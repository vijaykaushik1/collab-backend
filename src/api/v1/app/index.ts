import express, { Response } from "express";
import _ from "lodash";
import { ICustomExpressRequest } from "../../../middlewares/currentUserHandler";

import poHeaderRoute from "./poHeader/po-header.route";
import scheduleRouter from "./schedule/schedule.route";
import asnRouter from "./asn/asn.route";
import invoiceRoute from "./invoice/invoice.route";
import uploadRoute from "./upload/upload.route";
import rtvHeaderRouter from "./rtvHeader/rtv-header.route";
import documentCenterRouter from "./documentCenter/documentCenter.route";
import orderSuggestionRoute from "./orderSuggestion/orderSuggestion.route";
import commonRoute from "./common/common.route";
import grnRoute from "./grn/grn.route";
import paymentRoute from "./payment/payment.route";
import supplierRoute from "./supplier/supplier.route";
import productRoute from "./product/product.route";
import adminRoute from "./_admin/admin.route";
import machineGeneratedDoc from "./machineGeneratedDoc/machineGeneratedDoc.route";
import ewtRoute from "./ewt/ewt.route"
import insightsRoute from "./insights/insights.route";

const apiV1Router = express.Router();

apiV1Router.get("/", (req: ICustomExpressRequest, res: Response) => {
  res.status(200).json({
    status: "success",
    message: "Healthy check completed successfully",
  });
});

const defaultRoutes = [
  {
    path: "/admin",
    route: adminRoute,
  },
  {
    path: "/po",
    route: poHeaderRoute,
  },
  {
    path: "/schedule",
    route: scheduleRouter,
  },
  {
    path: "/asn",
    route: asnRouter,
  },
  {
    path: "/invoice",
    route: invoiceRoute,
  },
  {
    path: "/upload",
    route: uploadRoute,
  },
  {
    path: "/rtv",
    route: rtvHeaderRouter,
  },
  {
    path: "/document-center",
    route: documentCenterRouter,
  },
  {
    path: "/order-suggestion",
    route: orderSuggestionRoute,
  },
  {
    path: "/grn",
    route: grnRoute,
  },
  {
    path: "/payment",
    route: paymentRoute,
  },
  {
    path: "/common",
    route: commonRoute,
  },
  {
    path: "/supplier",
    route: supplierRoute,
  },
  {
    path: "/product",
    route: productRoute,
  },
  {
    path: "/machineGeneratedDoc",
    route: machineGeneratedDoc,
  },
  {
    path: "/ewt",
    route: ewtRoute
  },
  {
    path: "/insights",
    route: insightsRoute
  },
  {
    path: "/sales",
    route: require("./sales/sales.route").default,
  }
];

_.forEach(defaultRoutes, (route) => {
  apiV1Router.use(route.path, route.route);
});

export default apiV1Router;
