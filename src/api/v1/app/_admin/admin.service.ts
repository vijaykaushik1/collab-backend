import { User, Roles, UserDepartment, UserStore, UserSupplier, UserBuyer, StoreMaster, SupplierMaster, Buyer, ProductLevelMaster, UserLock } from "../../../../db/models";
import { sendEmailWithCsv, generatePassword } from '../../../../utils/apiUtils';
import { getPagingData } from "../../../../utils/pagination";
import { generateHash } from '../../../../utils/encryptionUtils';
import config from '../../../../config/global.constants';
const { SALT_ROUND, COMMON_PAGE_SIZE, COMMON_PAGE_NO, MAX_EXPORT_LIMIT_ROWS, FRONTEND_URL, EMAIL_S3_TEMPLATE, ROLE_MAPPING, DEFAULT_USER_REGISTRATION_PASSWORD } = config;
import db from "../../../../db";
import { welcomeEmail } from '../../../../views/emailTemplates/auth/welcomeEmail';

export const registerUserService = async (data: any) => {
    const transaction = await db.sequelize.transaction();
    try {
        const { id, username, email, role, firstName, middleName = "", lastName, countryCode = null, mobileNumber = null, active = true, storeCodes, supplierCodes, departmentCodes, buyerCodes, unlockUser, userEmails } = data;
        if (storeCodes?.length) {
            const storeCheck = await checkAllCodesExist(StoreMaster, storeCodes, 'storeCode', transaction);
            if (storeCheck.code === 0) {
                await transaction.rollback();
                return storeCheck;
            }
        }
        if (supplierCodes?.length) {
            const supplierCheck = await checkAllCodesExist(SupplierMaster, supplierCodes, 'supplierCode', transaction);
            if (supplierCheck.code === 0) {
                await transaction.rollback();
                return supplierCheck;
            }
        }
        if (departmentCodes?.length) {
            const departmentCheck = await checkAllCodesExist(ProductLevelMaster, departmentCodes, 'code1', transaction);
            if (departmentCheck.code === 0) {
                await transaction.rollback();
                return departmentCheck;
            }
        }
        if (buyerCodes?.length) {
            const buyerCheck = await checkAllCodesExist(Buyer, buyerCodes, 'code', transaction);
            if (buyerCheck.code === 0) {
                await transaction.rollback();
                return buyerCheck;
            }
        }

        const existingRole = await Roles.findByPk(role, { transaction });
        if (!existingRole) {
            await transaction.rollback();
            return { code: 0, message: 'Role does not exist.' };
        }

        if (id) {
            const uniqueUsernameCheck = await checkUniqueUsername(username, id, transaction);
            if (uniqueUsernameCheck.code === 0) {
                await transaction.rollback();
                return uniqueUsernameCheck;
            }
            if (unlockUser) {
                await UserLock.destroy({ where: { username } });
            }
            return await updateUser(id, { username, email, role, firstName, middleName, lastName, countryCode, mobileNumber, active, storeCodes, supplierCodes, departmentCodes, buyerCodes, userEmails }, transaction);
        }

        const existingUserWithUsername = await User.findOne({ where: { username }, transaction });
        if (existingUserWithUsername) {
            await transaction.rollback();
            return { code: 0, message: 'Username already exists.' };
        }

        const uniqueUsernameCheck = await checkUniqueUsername(username, null, transaction);
        if (uniqueUsernameCheck.code === 0) {
            await transaction.rollback();
            return uniqueUsernameCheck;
        }
        const password = DEFAULT_USER_REGISTRATION_PASSWORD || generatePassword(8);
        const hashedPassword = await generateHash(password, SALT_ROUND);
        const newUser = await User.create({ username, email, password: hashedPassword, role, firstName, middleName, lastName, countryCode, mobileNumber, active, emails: userEmails ?? null }, { transaction });

        await handleUserAssociations(newUser.id, storeCodes, supplierCodes, departmentCodes, buyerCodes, transaction);

        const emailHtmlContent = welcomeEmail({ firstName, role: existingRole.role, username, password, loginUrl: FRONTEND_URL }, {
            'prince_logo': `${EMAIL_S3_TEMPLATE}/prince-logo.png`,
            'et_banner': `${EMAIL_S3_TEMPLATE}/et-banner.jpg`,
            'check_circle': `${EMAIL_S3_TEMPLATE}/check_circle.jpg`
        });

        await sendEmailWithCsv(email, 'Welcome to our platform!', emailHtmlContent, null, null, []);

        await transaction.commit();
        return { code: 1, message: 'User registered successfully.', data: newUser };
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};

export const checkUniqueUsername = async (username: string, id?: number, transaction?: any) => {
    const existingUserWithUsername = await User.findOne({
        where: {
            username,
            ...(id && { id: { [db.Sequelize.Op.ne]: id } })
        },
        ...(transaction && { transaction })
    });
    if (existingUserWithUsername) {
        return { code: 0, message: 'Username already exists.' };
    }
    return { code: 1, message: 'Username is unique.' };
}

const updateUser = async (id: number, data: any, transaction: any) => {
    const { username, email, role, firstName, middleName, lastName, countryCode, mobileNumber, active, storeCodes, supplierCodes, departmentCodes, buyerCodes, userEmails } = data;

    const existingUser = await User.findOne({ where: { id }, transaction });
    if (!existingUser) {
        await transaction.rollback();
        return { code: 0, message: 'User does not exist.' };
    }

    const previousData = {
        username: existingUser.username,
        email: existingUser.email,
        role: existingUser.role,
        firstName: existingUser.firstName,
        middleName: existingUser.middleName,
        lastName: existingUser.lastName,
        countryCode: existingUser.countryCode,
        mobileNumber: existingUser.mobileNumber,
        active: existingUser.active,
        emails: existingUser.emails
    };

    const updatedData = {
        username,
        email,
        role,
        firstName,
        middleName,
        lastName,
        countryCode: countryCode ?? null,
        mobileNumber: mobileNumber ?? null,
        active,
        emails: userEmails ?? null,
    };
    await User.update(updatedData, { where: { id }, transaction });

    let updatedSecurity = await handleUserAssociations(id, storeCodes, supplierCodes, departmentCodes, buyerCodes, transaction);

    const emailHtmlContent = generateEmailContent('Your profile has been updated!', firstName, updatedData, previousData, updatedSecurity);
    await sendEmailWithCsv(email, 'Your profile has been updated!', emailHtmlContent);

    await transaction.commit();
    return { code: 1, message: 'User updated successfully and email sent.', data: { id } };
};

const handleUserAssociations = async (
    userId: number,
    storeCodes: string[],
    supplierCodes: string[],
    departmentCodes: string[],
    buyerCodes: string[],
    transaction: any
) => {
    const results = await Promise.all([
        handleAssociation(UserStore, userId, storeCodes, transaction, 'storeCode'),
        handleAssociation(UserSupplier, userId, supplierCodes, transaction, 'supplierCode'),
        handleAssociation(UserDepartment, userId, departmentCodes, transaction, 'departmentCode'),
        handleAssociation(UserBuyer, userId, buyerCodes, transaction, 'buyerCode')
    ]);

    return {
        storeCodes: results[0],
        supplierCodes: results[1],
        departmentCodes: results[2],
        buyerCodes: results[3]
    };
};

const handleAssociation = async (
    Model: any,
    userId: number,
    codes: string[],
    transaction: any,
    codeKey: string
) => {
    // Fetch all existing records for the user
    const existingRecords = await Model.findAll({ where: { userId }, transaction });

    // Extract existing codes from the database
    const existingCodes = existingRecords?.map((record: any) => record[codeKey]);

    // Determine codes to add (new ones)
    const codesToAdd = codes?.filter(code => !existingCodes.includes(code)) || [];

    // Determine codes to remove (not in the new list)
    const codesToRemove = existingCodes?.filter((code: any) => !codes.includes(code)) || [];

    if (codesToAdd.length) {
        await Model.bulkCreate(codesToAdd.map(code => ({ userId, [codeKey]: code })), { transaction });
    }

    if (codesToRemove.length) {
        await Model.destroy({ where: { userId, [codeKey]: codesToRemove }, transaction });
    }

    // Fetch all final codes that now exist
    const finalRecords = await Model.findAll({ where: { userId }, transaction });
    const finalCodes = finalRecords.map((record: any) => record[codeKey]);

    return { added: codesToAdd, removed: codesToRemove, finalCodes };
};

const generateEmailContent = (subject: string, firstName: string, details: any, previousData: any, updatedSecurity: any) => {
    return `
        <h1>${subject}</h1>
        <p>Dear ${firstName},</p>
        <p>Welcome to Prince Retail Group’s Supplier Portal! We're thrilled to have you on board.</p>
        <p>Here are your account details to get started:</p>
        <ul>
            ${Object.entries(details).map(([key, value]) => {
        const displayValue = key === 'role' ? ROLE_MAPPING[value as number] : value;
        const previousDisplayValue = key === 'role' ? ROLE_MAPPING[previousData[key]] : previousData[key];
        return previousData[key] !== value
            ? `<li>${key}: ${displayValue} (Previous: ${previousDisplayValue})</li>`
            : `<li>${key}: ${displayValue}</li>`;
    }).join('')}
        </ul>
        <h2>Updated Security Details:</h2>
        <ul>
            ${Object.entries(updatedSecurity).map(([key, value]) => {
        return `
                    <li>${key}:
                        <ul>
                            <li> Final: ${(value as { finalCodes: string[] }).finalCodes.join(', ') || 'None'}</li>
                            <li>Added: ${(value as { added: string[] }).added.join(', ') || 'None'}</li>
                            <li>Removed: ${(value as { removed: string[] }).removed.join(', ') || 'None'}</li>
                        </ul>
                    </li>
                `;
    }).join('')}
        </ul>
        <p>To ensure the security of your account, please log in and change your password immediately:</p>
        <p><b>Login URL: </b>${FRONTEND_URL}</p>
        <p>Best regards,</p>
        <p>The Team</p>
    `;
};

const checkAllCodesExist = async (Model: any, codes: string[], codeKey: string, transaction?: any) => {
    const existingRecords = await Model.findAll({
        where: {
            [codeKey]: codes
        },
        ...(transaction && { transaction })
    });
    const existingCodes = existingRecords.map((record: any) => record[codeKey]);
    const missingCodes = codes.filter(code => !existingCodes.includes(code));
    if (missingCodes.length > 0) {
        return {
            code: 0,
            message: `The following codes do not exist: ${missingCodes.join(', ')}`
        };
    }
    return {
        code: 1,
        message: 'All codes exist.'
    };
};

export const getUserDetailsById = async (id: number) => {
    try {
        const userData: any = await User.findOne({ where: { id }, attributes: { exclude: ['password'] } });
        if (!userData) {
            return { code: 0, message: 'User not found.' };
        }
        const user = userData?.toJSON();
        const userLock = await UserLock.findOne({ where: { username: user.username } });
        if (userLock && userLock.tillLocked) {
            user.isLocked = true;
        } else {
            user.isLocked = false
        }

        const roleQuery = 'SELECT * FROM roles AS r WHERE r.id = ?';
        const userStoresQuery = 'SELECT sm.store_code, sm.store_description as store_name FROM user_stores AS us JOIN store_masters AS sm ON us.store_code = sm.store_code WHERE us.userId = ?';
        const userSuppliersQuery = 'SELECT sm.supplier_code, sm.supplier_company_name as supplier_name FROM user_supplier AS us JOIN supplier_masters AS sm ON us.supplier_code = sm.supplier_code WHERE us.userId = ?';
        const userDepartmentsQuery = 'SELECT plm.code2 AS department_code, plm.description2 as department_name FROM user_departments AS ud JOIN product_level_master AS plm ON ud.department_code = plm.code2 WHERE ud.userId = ? GROUP BY plm.code2, plm.description2';
        const userBuyersQuery = 'SELECT b.code AS buyer_code, b.description as buyer_name FROM user_buyers AS ub JOIN buyer AS b ON ub.buyer_code = b.code WHERE ub.userId = ?';

        const [role, userStores, userSuppliers, userDepartments, userBuyers] = await Promise.all([
            db.sequelize.query(roleQuery, { replacements: [user.role], type: db.Sequelize.QueryTypes.SELECT }),
            db.sequelize.query(userStoresQuery, { replacements: [id], type: db.Sequelize.QueryTypes.SELECT }),
            db.sequelize.query(userSuppliersQuery, { replacements: [id], type: db.Sequelize.QueryTypes.SELECT }),
            db.sequelize.query(userDepartmentsQuery, { replacements: [id], type: db.Sequelize.QueryTypes.SELECT }),
            db.sequelize.query(userBuyersQuery, { replacements: [id], type: db.Sequelize.QueryTypes.SELECT })
        ]);

        const userDetails = {
            ...user,
            roleData: role?.[0],
            userStores,
            userSuppliers,
            userDepartments,
            userBuyers,
        };

        return { code: 1, message: 'User details fetched successfully.', data: userDetails };
    } catch (error) {
        throw error;
    }
};

export const getUserListService = async (
    limit: number,
    offset = 10,
    size = COMMON_PAGE_SIZE,
    page = COMMON_PAGE_NO,
    req?: any,
) => {
    try {
        const { search, sort, order, userIds, role, status, startDate, endDate, isExporting } = req?.query;
        const columnMappings: { [key: string]: string } = {
            id: 'usr.id',
            first_name: 'usr.first_name',
            middle_name: 'usr.middle_name',
            last_name: 'usr.last_name',
            username: 'usr.username',
            email: 'usr.email',
            phone: "CONCAT(usr.country_code,' ',usr.mobile_number)",
            role: 'r.role',
            status: "IF(usr.active=1, 'Active', 'Inactive')",
            lock_status: "IF(ul.id AND ul.till_locked IS NOT NULL, 'Yes', 'No')",
            created_at: 'usr.created_at',
            updated_at: 'usr.updated_at',
        };

        const orderColumn = columnMappings[sort] || 'usr.id';
        const orderDirection = order?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

        let whereFilter = " WHERE 1=1 ";
        if (search) {
            whereFilter += ` AND (
                usr.id LIKE :search OR 
                usr.first_name LIKE :search OR 
                usr.middle_name LIKE :search OR 
                usr.last_name LIKE :search OR 
                usr.username LIKE :search OR 
                usr.email LIKE :search OR 
                r.role LIKE :search OR
                CONCAT(usr.country_code,' ',usr.mobile_number) LIKE :search OR 
                IF(usr.active=1, 'Active', 'Inactive') LIKE :search OR 
                IF(ul.id AND ul.till_locked IS NOT NULL, 'Yes', 'No') LIKE :search OR 
                DATE_FORMAT(usr.created_at, '%Y-%m-%d') LIKE :search OR
                DATE_FORMAT(usr.updated_at, '%Y-%m-%d') LIKE :search
            ) `;
        }

        (startDate && endDate) && (whereFilter += ` AND usr.created_at BETWEEN :startDate AND :endDate `);
        (userIds && userIds.length) && (whereFilter += ` AND usr.id IN (:userIds) `);

        status && (whereFilter += ` AND IF(usr.active=1, 'Active', 'Inactive') = :status `);

        let countQuery = `SELECT COUNT(*) as total FROM users as usr LEFT JOIN roles as r ON r.id = usr.role LEFT JOIN user_lock as ul ON ul.username = usr.username`;

        countQuery += ` ${whereFilter !== "" ? whereFilter : ""}`;

        const totalResult = await db.sequelize.query(countQuery, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                search: `%${search}%`, status, role, userIds, startDate, endDate
            }
        });
        if (isExporting && totalResult[0]?.total > MAX_EXPORT_LIMIT_ROWS) {
            return { code: 0, message: `Please narrow down your filters as number of rows exceeded beyond downloadable limit ${MAX_EXPORT_LIMIT_ROWS}` };
        }

        let query = `
            SELECT 
                usr.id, usr.first_name, usr.middle_name, usr.last_name, usr.username, usr.email, 
                CONCAT(usr.country_code, ' ', usr.mobile_number) as phone, 
                IF(usr.active=1, 'Active', 'Inactive') as status, 
                r.role,
                IF(ul.id AND ul.till_locked IS NOT NULL, 'Yes', 'No') as lock_status,
                DATE_FORMAT(usr.created_at, '%Y-%m-%d') as created_at, 
                DATE_FORMAT(usr.updated_at, '%Y-%m-%d') as updated_at
            FROM users as usr
            LEFT JOIN roles as r ON r.id = usr.role
            LEFT JOIN user_lock as ul ON ul.username = usr.username
        `;
        query += ` ${whereFilter !== "" ? whereFilter : ""} `;
        query += ` ORDER BY ${orderColumn} ${orderDirection}`;
        if (!isExporting) {
            query += ` LIMIT :limit OFFSET :offset`;
        }

        const result = await db.sequelize.query(query, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                limit, offset, search: `%${search}%`, status, role, userIds, startDate, endDate
            }
        });

        if (isExporting) {
            return { code: 1, message: `Data found successfully.`, data: result };
        }

        return getPagingData(result, totalResult, page, size);
    } catch (error) {
        throw error;
    }
};

export const getUserListWithSuppliers = async () => {
    try {
        const users = await User.findAll({
            attributes: ['id', 'firstName', 'middleName', 'lastName', 'username', 'email', 'mobileNumber', 'role', 'createdAt', 'updatedAt', 'active'],
            include: [
                {
                    model: Roles,
                    attributes: ['role']
                },
                {
                    model: SupplierMaster,
                    as: 'userSuppliers',
                    attributes: ['supplier_code', 'supplier_company_name']
                }
            ]
        });

        return { code: 1, message: 'User list with suppliers fetched successfully.', data: users };
    } catch (error) {
        throw error;
    }
};