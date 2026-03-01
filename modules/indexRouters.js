import authRoutes from "./Auth/authRoutes.js";
import userRoutes from './User/userRoutes.js';
import propertyRoutes from './Property/propertyRoutes.js';
import contactRoutes from './contact/contactRoutes.js';
import propertyInquiryRoutes from './Property/propertyInquiry/propertyInquiryRoutes.js';
import agencyRoutes from './Agency/agencyRoutes.js';
import adminRoutes from "./Admin/admin.routes.js";

const routes = {
  auth: {
    path: '/api/saknly/v1/auth',
    router: authRoutes
  },
  agencies: {
    path: '/api/saknly/v1/agencies',
    router: agencyRoutes
  },
  properties: {
    path: '/api/saknly/v1/properties',
    router: propertyRoutes
  },
  users: {
    path: '/api/saknly/v1/users',
    router: userRoutes
  },
  admin: {
    path: '/api/saknly/v1/admin',
    router: adminRoutes
  },
  propertyInquiry: {
    path: '/api/saknly/v1/property-inquiry',
    router: propertyInquiryRoutes
  },
  contact: {
    path: '/api/saknly/v1/contact',
    router: contactRoutes
  }
};

export default routes;
