import express from 'express';
import { AccountRoutes } from '../modules/Account/account.routes';
import { AuthRoutes } from '../modules/Auth/auth.routes';

const router = express.Router();

const moduleRoutes = [
  { path: '/account', route: AccountRoutes },
  { path: '/auth', route: AuthRoutes },
];

moduleRoutes.forEach((item) => router.use(item.path, item.route));

export default router;
