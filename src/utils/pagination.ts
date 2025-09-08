import { Request } from "express"
import moment from 'moment'
import config from '../config/global.constants'
const { COMMON_PAGE_NO, COMMON_PAGE_SIZE } = config;
const getPagination = (req: Request) => {
    try {
        let { page, size } = req.query;
        page = page && !isNaN(parseInt(page as string)) ? page : '0';
        size = size && !isNaN(parseInt(size as string)) ? size : '10';
        const _page = parseInt(page as string);
        const limit = size ? +size : 10;
        const offset = _page ? _page * limit : 0;

        return { limit, offset };
    } catch {
        return { limit: 10, offset: 0 };
    }
};

const getPagingData = (data: any, count: any, page: any = COMMON_PAGE_NO, limit: any = COMMON_PAGE_SIZE) => {
    const currentPage = page ? +page : 0;
    const safeLimit = limit > 0 ? limit : COMMON_PAGE_SIZE; // Ensure limit is never zero
    const totalPages = count[0]?.total > 0 ? Math.ceil(count[0].total / safeLimit) : 0;
    return { totalItems: count[0]?.total, rows: data, totalPages, currentPage };
};


const getFilterData = (req: Request) => {
    const filterList = [];
    const { poNumbers, storeCodes, supplierCodes, startDate, endDate } = req.query;

    if (Array.isArray(poNumbers) && poNumbers.length) {
        filterList.push(`po.po_number IN (${poNumbers.join(",")})`)
    }

    if (Array.isArray(storeCodes) && storeCodes.length) {
        filterList.push(`po.store_code IN (${storeCodes.join(",")})`)
    }

    if (Array.isArray(supplierCodes) && supplierCodes.length) {
        filterList.push(`po.supplier_code IN (${supplierCodes.join(",")})`)
    }

    if (startDate && endDate) {
        const startDateStr = startDate as string;
        const endDateStr = endDate as string;
        filterList.push(`po.po_date BETWEEN '${moment(startDateStr).format('YYYY-MM-DD')}' AND '${moment(endDateStr).format('YYYY-MM-DD')}'`)
    }

    return filterList;
}

export { getPagination, getPagingData, getFilterData };