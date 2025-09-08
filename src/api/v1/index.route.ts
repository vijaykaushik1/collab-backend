import express, { Response }  from "express";
import _ from 'lodash';
import { ICustomExpressRequest } from "../../middlewares/currentUserHandler";


import authRouter from './auth/auth.route';
import appRouter from './app';

const apiV1Router = express.Router();

apiV1Router.get('/', (req: ICustomExpressRequest, res: Response) => {
    res.status(200).json({
      status: 'success',
      message: 'Healthy check completed successfully',
    });
  });


  const defaultRoutes = [
    {
      path: '/auth',
      route: authRouter
    },
    {
      path: '/',
      route: appRouter,
    }
  ];

  _.forEach(defaultRoutes, route => {
    apiV1Router.use(route.path, route.route);
  });

  export default apiV1Router;
