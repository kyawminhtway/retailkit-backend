import { Router } from "express";
import AppUserController from "./controllers";
import { controllerWrapper } from "../../utils/request-handler";

// App User
const appUserRoutes: Router = Router();

appUserRoutes.post('/query', controllerWrapper(AppUserController.getRecords));
appUserRoutes.post('/batch', controllerWrapper(AppUserController.createMultipleRecords));
appUserRoutes.patch('/batch', controllerWrapper(AppUserController.updateMultipleRecords));
appUserRoutes.post('/batch-delete', controllerWrapper(AppUserController.deleteMultipleRecords));

appUserRoutes.get('/:id', controllerWrapper(AppUserController.getRecordByID));
appUserRoutes.patch('/:id', controllerWrapper(AppUserController.updateSingleRecord));
appUserRoutes.delete('/:id', controllerWrapper(AppUserController.deleteSingleRecord));
appUserRoutes.post('/', controllerWrapper(AppUserController.createSingleRecord));

// Auth
const authRoutes: Router = Router();

authRoutes.post('/token', controllerWrapper(AppUserController.login));
authRoutes.post('/refresh-token', controllerWrapper(AppUserController.refreshToken));

export default {
    appUserRoutes,
    authRoutes
};
