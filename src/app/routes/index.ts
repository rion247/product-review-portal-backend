import express from 'express';
import { AccountRoutes } from '../modules/Account/account.routes';
import { AdminRoutes } from '../modules/Admin/admin.routes';
import { AuthRoutes } from '../modules/Auth/auth.routes';
import { CategoryRoutes } from '../modules/Category/category.routes';
import { CommentRoutes } from '../modules/Comment/comment.routes';
import { MetaRoutes } from '../modules/Meta/meta.routes';
import { PaymentRoutes } from '../modules/Payment/payment.routes';
import { ReplyRoutes } from '../modules/Reply/reply.routes';
import { ReviewRoutes } from '../modules/Review/review.routes';
import { UserRoutes } from '../modules/User/user.routes';

const router = express.Router();

const moduleRoutes = [
  { path: '/account', route: AccountRoutes },
  { path: '/auth', route: AuthRoutes },
  { path: '/admin', route: AdminRoutes },
  { path: '/user', route: UserRoutes },
  { path: '/category', route: CategoryRoutes },
  { path: '/review', route: ReviewRoutes },
  { path: '/payment', route: PaymentRoutes },
  { path: '/meta', route: MetaRoutes },
  { path: '/comment', route: CommentRoutes },
  { path: '/reply', route: ReplyRoutes },
];

moduleRoutes.forEach((item) => router.use(item.path, item.route));

export default router;
