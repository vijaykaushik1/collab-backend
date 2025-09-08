import type { Sequelize } from 'sequelize';
import { PoHeader } from './PoHeader';
import { PoLine } from './PoLine';
import { SupplierMaster } from './SupplierMaster';
import { StoreMaster } from './StoreMaster';
import { ProductMaster } from './ProductMaster';
import { CountryMaster } from './CountryMaster';
import { CurrencyMaster } from './CurrencyMaster';
import { PohSchedule } from './PohSchedule';
import { PolSchedule } from './PolSchedule';
import { PohAsn } from './PohAsn';
import { PolAsnCarton } from './PolAsnCarton';
import { PolGrn } from './PolGrn';
import { PohInv } from './PohInv';
import { PolInv } from './PolInv';
import { PohPayment } from './PohPayment';
import { PolPayment } from './PolPayment';
import { User } from './user';
import { Module } from './Module';
import { ModuleFields } from './ModuleFields';
import { Rules } from './Rules';
import { RuleConfigs } from './RuleConfigs';
import { DocFolders } from './DocFolders';
import { DocFiles } from './DocFiles';
import { DocFilePermissions } from './DocFilePermissions';
import { DocFolderPermissions } from './DocFolderPermissions';
import { FileReadStatus } from './FileReadStatus';
import { SoHeader } from './SoHeader';
import { SoLine } from './SoLine';
import { AsnDelivery } from './AsnDelivery';
import { PoTracking } from './PoTracking';
import { SupplierAddresses } from './SupplierAddresses';
import { SupplierContacts } from './SupplierContacts';
import { SupplierDocuments } from './SupplierDocuments';
import { ProductImages } from './ProductImages';
import { CostRevisionRequest } from './CostRevisionRequest';
import { PoAllowances } from './PoAllowances';
import { AllowanceMaster } from './AllowanceMaster';
import { RtvReturnReasonMaster } from './RtvReturnReasonMaster';
import { RtvHeader } from './RtvHeader';
import { RtvStatusMaster } from './RtvStatusMaster';
import { RtvLines } from './RtvLines';
import { ProductLevelMaster } from './ProductLevelMaster';
import { GeoLevelMaster } from './GeoLevelMaster';
import { VendorBillsPayments } from './VendorBillsPayments';
import { PaymentTermMaster } from './PaymentTermMaster';
import { ProductUpcDim } from './ProductUpcDim';
import { ProductVendorCostDim } from './ProductVendorCostDim';
import { VendorAllowance } from './VendorAllowance';
import { AllowanceImpact } from './AllowanceImpact';
import { ProductVendorAllowance } from './ProductVendorAllowance';
import { BrandMasters } from './BrandMasters';
import { Buyer } from './Buyer';
import { DiscountMaster } from './DiscountMaster';
import { GLCompany } from './GLCompany';
import { ProductAttrMapping } from './ProductAttrMapping';
import { ProductAttrMaster } from './ProductAttrMaster';
import { ProductSecondaryVendorDim } from './ProductSecondaryVendorDim';
import { ProductSetAttrDim } from './ProductSetAttrDim';
import { VendorProductDiscount } from './VendorProductDiscount';
import { Roles } from './Roles';
import { UserDepartment } from './UserDepartment';
import { UserStore } from './UserStore';
import { UserSupplier } from './UserSupplier';
import { UserBuyer } from './UserBuyer';
import { VendorBrandMapping } from './VendorBrandMapping';
import { SupplierMapping } from './SupplierMapping';
import { InterfaceLog } from './InterfaceLog';
import { EmailStatus } from './EmailStatus';
import { CommonConfig } from './CommonConfig';
import { UserLock } from './UserLock';
import { PohGrn } from './PohGrn';
import { BillCreditNotes } from './BillCreditNotes';
import { BillCreditApplications } from './BillCreditApplications';
import { SaleHeader } from './SaleHeader';
import { SaleLine } from './SaleLine';
import { EwtLogs } from './EwtLogs';
import { EwtDownloadLogs } from './EwtDownloadLogs';
import { PohInvsFiles } from './PohInvsFiles';

export {
  PoHeader,
  PoLine,
  SupplierMaster,
  StoreMaster,
  ProductMaster,
  CountryMaster,
  CurrencyMaster,
  PohSchedule,
  PolSchedule,
  PohAsn,
  PolAsnCarton,
  PolGrn,
  PohInv,
  PolInv,
  PohPayment,
  PolPayment,
  User,
  Module,
  ModuleFields,
  Rules,
  RuleConfigs,
  DocFolders,
  DocFiles,
  DocFilePermissions,
  DocFolderPermissions,
  FileReadStatus,
  SoHeader,
  SoLine,
  AsnDelivery,
  PoTracking,
  SupplierAddresses,
  SupplierContacts,
  SupplierDocuments,
  ProductImages,
  CostRevisionRequest,
  PoAllowances,
  AllowanceMaster,
  RtvReturnReasonMaster,
  RtvHeader,
  RtvStatusMaster,
  RtvLines,
  ProductLevelMaster,
  GeoLevelMaster,
  VendorBillsPayments,
  PaymentTermMaster,
  ProductUpcDim,
  ProductVendorCostDim,
  VendorAllowance,
  AllowanceImpact,
  ProductVendorAllowance,
  BrandMasters,
  Buyer,
  DiscountMaster,
  GLCompany,
  ProductAttrMapping,
  ProductAttrMaster,
  ProductSecondaryVendorDim,
  ProductSetAttrDim,
  VendorProductDiscount,
  Roles,
  UserDepartment,
  UserStore,
  UserSupplier,
  UserBuyer,
  VendorBrandMapping,
  SupplierMapping,
  InterfaceLog,
  EmailStatus,
  CommonConfig,
  UserLock,
  PohGrn,
  BillCreditNotes,
  BillCreditApplications,
  SaleHeader,
  SaleLine,
  EwtLogs,
  EwtDownloadLogs,
  PohInvsFiles,
}

export function initModels(sequelize: Sequelize) {
  PoHeader.initModel(sequelize)
  PoLine.initModel(sequelize)
  SupplierMaster.initModel(sequelize)
  StoreMaster.initModel(sequelize)
  ProductMaster.initModel(sequelize)
  CountryMaster.initModel(sequelize)
  CurrencyMaster.initModel(sequelize)
  PohSchedule.initModel(sequelize)
  PolSchedule.initModel(sequelize)
  PohAsn.initModel(sequelize)
  PolAsnCarton.initModel(sequelize)
  PohInv.initModel(sequelize)
  PolInv.initModel(sequelize)
  PohPayment.initModel(sequelize)
  PolPayment.initModel(sequelize)
  User.initModel(sequelize);
  Module.initModel(sequelize);
  ModuleFields.initModel(sequelize);
  Module.hasMany(ModuleFields, { foreignKey: 'moduleId', as: 'module_children' });
  ModuleFields.belongsTo(Module, { foreignKey: 'moduleId', as: 'parent_module' });
  // ModuleFields.hasMany(RuleConfigs, { foreignKey: 'primaryField', as: 'primary_field_rule' });
  // ModuleFields.hasMany(RuleConfigs, { foreignKey: 'dependentField', as: 'dependent_field_rule' });
  Rules.initModel(sequelize);
  RuleConfigs.initModel(sequelize);
  Rules.hasMany(RuleConfigs, { foreignKey: 'ruleId', as: 'rule_children' });
  RuleConfigs.belongsTo(Rules, { foreignKey: 'ruleId', as: 'parent_rule' });
  DocFolders.initModel(sequelize);
  DocFiles.initModel(sequelize);
  DocFolders.hasMany(DocFiles, { foreignKey: 'folderId', as: 'folder_files' });
  DocFiles.belongsTo(DocFolders, { foreignKey: 'folderId', as: 'file_folder' });
  DocFilePermissions.initModel(sequelize);
  DocFiles.hasMany(DocFilePermissions, { foreignKey: 'fileId', as: 'doc_file_permissions' });
  DocFolderPermissions.initModel(sequelize);
  DocFolders.hasMany(DocFolderPermissions, { foreignKey: 'folderId', as: 'doc_folder_permissions' });
  DocFolderPermissions.hasOne(User, { foreignKey: 'id', as: 'user' });
  DocFilePermissions.hasOne(User, { foreignKey: 'id', as: 'user' });

  FileReadStatus.initModel(sequelize);
  SoHeader.initModel(sequelize);
  SoLine.initModel(sequelize);
  AsnDelivery.initModel(sequelize);
  PoTracking.initModel(sequelize);
  PolGrn.initModel(sequelize);
  SupplierAddresses.initModel(sequelize);
  SupplierContacts.initModel(sequelize);
  SupplierDocuments.initModel(sequelize);
  ProductImages.initModel(sequelize);
  CostRevisionRequest.initModel(sequelize);
  PoAllowances.initModel(sequelize);
  AllowanceMaster.initModel(sequelize);
  RtvReturnReasonMaster.initModel(sequelize);
  RtvHeader.initModel(sequelize);
  RtvStatusMaster.initModel(sequelize);
  RtvLines.initModel(sequelize);
  ProductLevelMaster.initModel(sequelize);
  GeoLevelMaster.initModel(sequelize);
  VendorBillsPayments.initModel(sequelize);
  PaymentTermMaster.initModel(sequelize);
  ProductUpcDim.initModel(sequelize);
  ProductVendorCostDim.initModel(sequelize);
  VendorAllowance.initModel(sequelize);
  AllowanceImpact.initModel(sequelize);
  ProductVendorAllowance.initModel(sequelize);
  BrandMasters.initModel(sequelize);
  Buyer.initModel(sequelize);
  DiscountMaster.initModel(sequelize);
  GLCompany.initModel(sequelize);
  ProductAttrMapping.initModel(sequelize);
  ProductAttrMaster.initModel(sequelize);
  ProductSecondaryVendorDim.initModel(sequelize);
  ProductSetAttrDim.initModel(sequelize);
  VendorProductDiscount.initModel(sequelize);
  Roles.initModel(sequelize);
  UserDepartment.initModel(sequelize);
  UserStore.initModel(sequelize);
  UserSupplier.initModel(sequelize);
  UserBuyer.initModel(sequelize);
  VendorBrandMapping.initModel(sequelize);
  SupplierMapping.initModel(sequelize);
  InterfaceLog.initModel(sequelize);
  EmailStatus.initModel(sequelize);
  CommonConfig.initModel(sequelize);
  UserLock.initModel(sequelize);
  PohGrn.initModel(sequelize);
  BillCreditNotes.initModel(sequelize);
  BillCreditApplications.initModel(sequelize);
  SaleHeader.initModel(sequelize);
  SaleLine.initModel(sequelize);
  EwtLogs.initModel(sequelize);
  EwtDownloadLogs.initModel(sequelize);
  PohInvsFiles.initModel(sequelize);

  return {
    PoHeader,
    PoLine,
    SupplierMaster,
    StoreMaster,
    ProductMaster,
    CountryMaster,
    CurrencyMaster,
    PohSchedule,
    PolSchedule,
    PohAsn,
    PolAsnCarton,
    PohInv,
    PolInv,
    PohPayment,
    PolPayment,
    User,
    Module,
    ModuleFields,
    Rules,
    RuleConfigs,
    DocFolders,
    DocFiles,
    DocFilePermissions,
    DocFolderPermissions,
    FileReadStatus,
    SoHeader,
    SoLine,
    AsnDelivery,
    PoTracking,
    PolGrn,
    SupplierAddresses,
    SupplierContacts,
    SupplierDocuments,
    ProductImages,
    CostRevisionRequest,
    PoAllowances,
    AllowanceMaster,
    RtvReturnReasonMaster,
    RtvHeader,
    RtvStatusMaster,
    RtvLines,
    ProductLevelMaster,
    GeoLevelMaster,
    VendorBillsPayments,
    PaymentTermMaster,
    ProductUpcDim,
    ProductVendorCostDim,
    VendorAllowance,
    AllowanceImpact,
    ProductVendorAllowance,
    BrandMasters,
    Buyer,
    DiscountMaster,
    GLCompany,
    ProductAttrMapping,
    ProductAttrMaster,
    ProductSecondaryVendorDim,
    ProductSetAttrDim,
    VendorProductDiscount,
    Roles,
    UserDepartment,
    UserStore,
    UserSupplier,
    UserBuyer,
    VendorBrandMapping,
    SupplierMapping,
    InterfaceLog,
    EmailStatus,
    CommonConfig,
    UserLock,
    PohGrn,
    BillCreditNotes,
    BillCreditApplications,
    SaleHeader,
    SaleLine,
    EwtLogs,
    EwtDownloadLogs,
    PohInvsFiles,
  }
}
