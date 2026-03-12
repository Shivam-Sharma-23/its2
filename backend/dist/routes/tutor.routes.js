"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const tutor_controller_1 = require("../controllers/tutor.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.get('/chats', auth_middleware_1.authenticateUser, tutor_controller_1.getChatHistory);
router.post('/chat', auth_middleware_1.authenticateUser, tutor_controller_1.chatWithTutor);
exports.default = router;
