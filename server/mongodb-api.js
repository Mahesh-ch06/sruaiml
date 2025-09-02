"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var cors_1 = require("cors");
var dotenv_1 = require("dotenv");
var mongoose_1 = require("mongoose");
// Load environment variables
dotenv_1.default.config();
var app = (0, express_1.default)();
var PORT = process.env.PORT || 3001;
// Middleware
app.use((0, cors_1.default)({
    origin: ['http://localhost:8080', 'http://localhost:5173', 'http://localhost:8081', 'http://localhost:8082', 'http://localhost:8083'],
    credentials: true
}));
app.use(express_1.default.json());
// MongoDB Connection
var connectMongoDB = function () { return __awaiter(void 0, void 0, void 0, function () {
    var mongoUri, error_1;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 2, , 3]);
                mongoUri = process.env.MONGODB_URI;
                if (!mongoUri) {
                    throw new Error('MongoDB URI not found in environment variables');
                }
                return [4 /*yield*/, mongoose_1.default.connect(mongoUri)];
            case 1:
                _a.sent();
                console.log('✅ Connected to MongoDB');
                return [3 /*break*/, 3];
            case 2:
                error_1 = _a.sent();
                console.error('❌ MongoDB connection error:', error_1);
                process.exit(1);
                return [3 /*break*/, 3];
            case 3: return [2 /*return*/];
        }
    });
}); };
// User Profile Schema
var userProfileSchema = new mongoose_1.default.Schema({
    uid: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    displayName: { type: String, required: true },
    fullName: { type: String },
    hallTicket: { type: String, sparse: true }, // sparse allows multiple null values
    phone: { type: String },
    department: { type: String },
    academicYear: { type: String },
    profilePictureUrl: { type: String },
    activityPoints: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'inactive', 'banned'], default: 'active' },
    isProfileComplete: { type: Boolean, default: false },
    isFirstTimeLogin: { type: Boolean, default: true },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    dailyClaims: {
        checkIn: { type: Date },
        profileView: { type: Date },
        activity: { type: Date },
        event: { type: Date }
    }
}, {
    timestamps: true
});
// Add unique index for hall ticket (ignoring null values)
userProfileSchema.index({ hallTicket: 1 }, { unique: true, sparse: true });
// Activity Point Schema
var activityPointSchema = new mongoose_1.default.Schema({
    userId: { type: String, required: true, index: true },
    points: { type: Number, required: true },
    reason: { type: String, required: true },
    type: { type: String, enum: ['earned', 'spent', 'bonus', 'penalty'], required: true },
    createdBy: { type: String }
}, {
    timestamps: true
});
// Create models
var UserProfile = mongoose_1.default.model('UserProfile', userProfileSchema);
var ActivityPoint = mongoose_1.default.model('ActivityPoint', activityPointSchema);
// Helper function to convert MongoDB document to JSON
var mongoDocToProfile = function (doc) {
    var _a, _b, _c, _d, _e, _f;
    return {
        uid: doc.uid,
        email: doc.email,
        displayName: doc.displayName,
        fullName: doc.fullName,
        hallTicket: doc.hallTicket,
        phone: doc.phone,
        department: doc.department,
        academicYear: doc.academicYear,
        profilePictureUrl: doc.profilePictureUrl,
        activityPoints: doc.activityPoints || 0,
        status: doc.status || 'active',
        isProfileComplete: doc.isProfileComplete || false,
        createdAt: ((_a = doc.createdAt) === null || _a === void 0 ? void 0 : _a.toISOString()) || new Date().toISOString(),
        lastLoginAt: ((_b = doc.updatedAt) === null || _b === void 0 ? void 0 : _b.toISOString()) || new Date().toISOString(),
        isFirstTimeLogin: doc.isFirstTimeLogin !== undefined ? doc.isFirstTimeLogin : true,
        role: doc.role || 'student',
        dailyClaims: doc.dailyClaims ? {
            checkIn: (_c = doc.dailyClaims.checkIn) === null || _c === void 0 ? void 0 : _c.toISOString(),
            profileView: (_d = doc.dailyClaims.profileView) === null || _d === void 0 ? void 0 : _d.toISOString(),
            activity: (_e = doc.dailyClaims.activity) === null || _e === void 0 ? void 0 : _e.toISOString(),
            event: (_f = doc.dailyClaims.event) === null || _f === void 0 ? void 0 : _f.toISOString()
        } : undefined
    };
};
// API Routes
// Test connection
app.get('/api/test', function (req, res) {
    res.json({
        message: 'MongoDB API Server is running!',
        connected: mongoose_1.default.connection.readyState === 1,
        timestamp: new Date().toISOString()
    });
});
// Check hall ticket uniqueness
app.get('/api/hall-ticket/check/:hallTicket', function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var hallTicket, excludeUid, query, existingProfile, error_2;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 2, , 3]);
                hallTicket = req.params.hallTicket;
                excludeUid = req.query.excludeUid;
                if (!hallTicket.trim()) {
                    return [2 /*return*/, res.json({ isUnique: true })];
                }
                query = {
                    hallTicket: { $regex: new RegExp("^".concat(hallTicket, "$"), 'i') }
                };
                if (excludeUid) {
                    query.uid = { $ne: excludeUid };
                }
                return [4 /*yield*/, UserProfile.findOne(query)];
            case 1:
                existingProfile = _a.sent();
                res.json({ isUnique: !existingProfile });
                return [3 /*break*/, 3];
            case 2:
                error_2 = _a.sent();
                console.error('Error checking hall ticket uniqueness:', error_2);
                res.status(500).json({ error: 'Internal server error' });
                return [3 /*break*/, 3];
            case 3: return [2 /*return*/];
        }
    });
}); });
// Get user profile
app.get('/api/profile/:uid', function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var uid, profile, error_3;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 2, , 3]);
                uid = req.params.uid;
                return [4 /*yield*/, UserProfile.findOne({ uid: uid })];
            case 1:
                profile = _a.sent();
                if (!profile) {
                    return [2 /*return*/, res.status(404).json({ error: 'Profile not found' })];
                }
                res.json(mongoDocToProfile(profile));
                return [3 /*break*/, 3];
            case 2:
                error_3 = _a.sent();
                console.error('Error fetching profile:', error_3);
                res.status(500).json({ error: 'Internal server error' });
                return [3 /*break*/, 3];
            case 3: return [2 /*return*/];
        }
    });
}); });
// Create user profile
app.post('/api/profile', function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var _a, uid, email, displayName, isGoogleAuth, additionalData, existingProfile, query, existingHallTicket, isAdmin, isProfileComplete, profileData, newProfile, existingWelcomeBonus, activityPoint, savedProfile, error_4;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _b.trys.push([0, 13, , 14]);
                _a = req.body, uid = _a.uid, email = _a.email, displayName = _a.displayName, isGoogleAuth = _a.isGoogleAuth, additionalData = _a.additionalData;
                return [4 /*yield*/, UserProfile.findOne({ uid: uid })];
            case 1:
                existingProfile = _b.sent();
                if (existingProfile) {
                    return [2 /*return*/, res.json(mongoDocToProfile(existingProfile))];
                }
                if (!(additionalData === null || additionalData === void 0 ? void 0 : additionalData.hallTicket)) return [3 /*break*/, 3];
                query = {
                    hallTicket: { $regex: new RegExp("^".concat(additionalData.hallTicket, "$"), 'i') }
                };
                return [4 /*yield*/, UserProfile.findOne(query)];
            case 2:
                existingHallTicket = _b.sent();
                if (existingHallTicket) {
                    return [2 /*return*/, res.status(400).json({ error: 'Hall ticket number already exists. Please use a different hall ticket number.' })];
                }
                _b.label = 3;
            case 3:
                isAdmin = email === 'maheshch1094@gmail.com' || email === 'nikhilnakka52@gmail.com';
                isProfileComplete = !isGoogleAuth && !!(additionalData === null || additionalData === void 0 ? void 0 : additionalData.fullName);
                console.log('Creating profile:', {
                    uid: uid,
                    email: email,
                    displayName: displayName,
                    isGoogleAuth: isGoogleAuth,
                    isProfileComplete: isProfileComplete,
                    hasAdditionalData: !!additionalData,
                    hasFullName: !!(additionalData === null || additionalData === void 0 ? void 0 : additionalData.fullName)
                });
                profileData = {
                    uid: uid,
                    email: email,
                    displayName: displayName,
                    fullName: (additionalData === null || additionalData === void 0 ? void 0 : additionalData.fullName) || displayName,
                    hallTicket: additionalData === null || additionalData === void 0 ? void 0 : additionalData.hallTicket,
                    phone: additionalData === null || additionalData === void 0 ? void 0 : additionalData.phone,
                    department: additionalData === null || additionalData === void 0 ? void 0 : additionalData.department,
                    academicYear: additionalData === null || additionalData === void 0 ? void 0 : additionalData.academicYear,
                    activityPoints: 0,
                    status: 'active',
                    isProfileComplete: isProfileComplete,
                    isFirstTimeLogin: isGoogleAuth || !(additionalData === null || additionalData === void 0 ? void 0 : additionalData.fullName),
                    role: isAdmin ? 'admin' : 'student'
                };
                newProfile = new UserProfile(profileData);
                return [4 /*yield*/, newProfile.save()];
            case 4:
                _b.sent();
                if (!isProfileComplete) return [3 /*break*/, 10];
                console.log('Profile is complete, checking for welcome bonus...');
                return [4 /*yield*/, ActivityPoint.findOne({
                        userId: uid,
                        reason: { $regex: /Welcome bonus/i }
                    })];
            case 5:
                existingWelcomeBonus = _b.sent();
                if (!!existingWelcomeBonus) return [3 /*break*/, 8];
                console.log('No existing welcome bonus found, creating one...');
                activityPoint = new ActivityPoint({
                    userId: uid,
                    points: 150,
                    reason: 'Welcome bonus for complete profile',
                    type: 'bonus'
                });
                return [4 /*yield*/, activityPoint.save()];
            case 6:
                _b.sent();
                // Update user's activity points
                newProfile.activityPoints += 150;
                return [4 /*yield*/, newProfile.save()];
            case 7:
                _b.sent();
                console.log('Welcome bonus added: 150 points');
                return [3 /*break*/, 9];
            case 8:
                console.log('Welcome bonus already exists, skipping...');
                _b.label = 9;
            case 9: return [3 /*break*/, 11];
            case 10:
                console.log('Profile is not complete, no welcome bonus awarded');
                _b.label = 11;
            case 11: return [4 /*yield*/, UserProfile.findOne({ uid: uid })];
            case 12:
                savedProfile = _b.sent();
                res.json(mongoDocToProfile(savedProfile));
                return [3 /*break*/, 14];
            case 13:
                error_4 = _b.sent();
                console.error('Error creating profile:', error_4);
                res.status(500).json({ error: 'Internal server error' });
                return [3 /*break*/, 14];
            case 14: return [2 /*return*/];
        }
    });
}); });
// Update user profile
app.put('/api/profile/:uid', function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var uid, updates, query, existingHallTicket, updatedProfile, error_5;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 4, , 5]);
                uid = req.params.uid;
                updates = req.body;
                if (!updates.hallTicket) return [3 /*break*/, 2];
                query = {
                    hallTicket: { $regex: new RegExp("^".concat(updates.hallTicket, "$"), 'i') },
                    uid: { $ne: uid }
                };
                return [4 /*yield*/, UserProfile.findOne(query)];
            case 1:
                existingHallTicket = _a.sent();
                if (existingHallTicket) {
                    return [2 /*return*/, res.status(400).json({ error: 'Hall ticket number already exists. Please use a different hall ticket number.' })];
                }
                _a.label = 2;
            case 2: return [4 /*yield*/, UserProfile.findOneAndUpdate({ uid: uid }, __assign(__assign({}, updates), { updatedAt: new Date() }), { new: true })];
            case 3:
                updatedProfile = _a.sent();
                if (!updatedProfile) {
                    return [2 /*return*/, res.status(404).json({ error: 'Profile not found' })];
                }
                res.json(mongoDocToProfile(updatedProfile));
                return [3 /*break*/, 5];
            case 4:
                error_5 = _a.sent();
                console.error('Error updating profile:', error_5);
                res.status(500).json({ error: 'Internal server error' });
                return [3 /*break*/, 5];
            case 5: return [2 /*return*/];
        }
    });
}); });
// Complete user profile
app.post('/api/profile/:uid/complete', function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var uid, profileData, query, existingHallTicket, profile, existingBonuses, bonusActivities, hasWelcomeBonus, hasCompletionBonus, totalBonusPoints, _i, bonusActivities_1, activity, activityPoint, error_6;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 11, , 12]);
                uid = req.params.uid;
                profileData = req.body;
                if (!profileData.hallTicket) return [3 /*break*/, 2];
                query = {
                    hallTicket: { $regex: new RegExp("^".concat(profileData.hallTicket, "$"), 'i') },
                    uid: { $ne: uid }
                };
                return [4 /*yield*/, UserProfile.findOne(query)];
            case 1:
                existingHallTicket = _a.sent();
                if (existingHallTicket) {
                    return [2 /*return*/, res.status(400).json({ error: 'Hall ticket number already exists. Please use a different hall ticket number.' })];
                }
                _a.label = 2;
            case 2: return [4 /*yield*/, UserProfile.findOneAndUpdate({ uid: uid }, __assign(__assign({}, profileData), { isProfileComplete: true, isFirstTimeLogin: false, updatedAt: new Date() }), { new: true })];
            case 3:
                profile = _a.sent();
                if (!profile) {
                    return [2 /*return*/, res.status(404).json({ error: 'Profile not found' })];
                }
                return [4 /*yield*/, ActivityPoint.find({
                        userId: uid,
                        $or: [
                            { reason: { $regex: /Welcome bonus/i } },
                            { reason: { $regex: /Profile completion/i } }
                        ]
                    })];
            case 4:
                existingBonuses = _a.sent();
                bonusActivities = [];
                hasWelcomeBonus = existingBonuses.some(function (b) { return b.reason.toLowerCase().includes('welcome bonus'); });
                if (!hasWelcomeBonus) {
                    bonusActivities.push({
                        userId: uid,
                        points: 150,
                        reason: 'Welcome bonus for complete profile',
                        type: 'bonus'
                    });
                }
                hasCompletionBonus = existingBonuses.some(function (b) { return b.reason.toLowerCase().includes('profile completion'); });
                if (!hasCompletionBonus) {
                    bonusActivities.push({
                        userId: uid,
                        points: 50,
                        reason: 'Profile completion bonus',
                        type: 'bonus'
                    });
                }
                totalBonusPoints = 0;
                _i = 0, bonusActivities_1 = bonusActivities;
                _a.label = 5;
            case 5:
                if (!(_i < bonusActivities_1.length)) return [3 /*break*/, 8];
                activity = bonusActivities_1[_i];
                activityPoint = new ActivityPoint(activity);
                return [4 /*yield*/, activityPoint.save()];
            case 6:
                _a.sent();
                totalBonusPoints += activity.points;
                _a.label = 7;
            case 7:
                _i++;
                return [3 /*break*/, 5];
            case 8:
                if (!(totalBonusPoints > 0)) return [3 /*break*/, 10];
                profile.activityPoints += totalBonusPoints;
                return [4 /*yield*/, profile.save()];
            case 9:
                _a.sent();
                _a.label = 10;
            case 10:
                res.json(mongoDocToProfile(profile));
                return [3 /*break*/, 12];
            case 11:
                error_6 = _a.sent();
                console.error('Error completing profile:', error_6);
                res.status(500).json({ error: 'Internal server error' });
                return [3 /*break*/, 12];
            case 12: return [2 /*return*/];
        }
    });
}); });
// Get user activity history
app.get('/api/activity/:uid', function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var uid, activities, activityHistory, error_7;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 2, , 3]);
                uid = req.params.uid;
                return [4 /*yield*/, ActivityPoint.find({ userId: uid })
                        .sort({ createdAt: -1 })];
            case 1:
                activities = _a.sent();
                activityHistory = activities.map(function (activity) { return ({
                    id: activity._id.toString(),
                    userId: activity.userId,
                    points: activity.points,
                    reason: activity.reason,
                    type: activity.type,
                    createdAt: activity.createdAt.toISOString(),
                    createdBy: activity.createdBy
                }); });
                res.json(activityHistory);
                return [3 /*break*/, 3];
            case 2:
                error_7 = _a.sent();
                console.error('Error fetching activity history:', error_7);
                res.status(500).json({ error: 'Internal server error' });
                return [3 /*break*/, 3];
            case 3: return [2 /*return*/];
        }
    });
}); });
// Get all profiles (for leaderboard)
app.get('/api/profiles', function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var profiles, profilesData, error_8;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 2, , 3]);
                return [4 /*yield*/, UserProfile.find({})];
            case 1:
                profiles = _a.sent();
                profilesData = profiles.map(function (profile) { return mongoDocToProfile(profile); });
                res.json(profilesData);
                return [3 /*break*/, 3];
            case 2:
                error_8 = _a.sent();
                console.error('Error fetching profiles:', error_8);
                res.status(500).json({ error: 'Internal server error' });
                return [3 /*break*/, 3];
            case 3: return [2 /*return*/];
        }
    });
}); });
// Admin add points
app.post('/api/admin/points/add', function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var _a, userId, points, reason, adminId, profile, activityPoint, error_9;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _b.trys.push([0, 4, , 5]);
                _a = req.body, userId = _a.userId, points = _a.points, reason = _a.reason, adminId = _a.adminId;
                return [4 /*yield*/, UserProfile.findOne({ uid: userId })];
            case 1:
                profile = _b.sent();
                if (!profile) {
                    return [2 /*return*/, res.status(404).json({ error: 'User not found' })];
                }
                activityPoint = new ActivityPoint({
                    userId: userId,
                    points: points,
                    reason: "[ADMIN] ".concat(reason),
                    type: 'bonus',
                    createdBy: adminId
                });
                return [4 /*yield*/, activityPoint.save()];
            case 2:
                _b.sent();
                // Update user's total points
                profile.activityPoints += points;
                return [4 /*yield*/, profile.save()];
            case 3:
                _b.sent();
                res.json({ success: true });
                return [3 /*break*/, 5];
            case 4:
                error_9 = _b.sent();
                console.error('Error adding admin points:', error_9);
                res.status(500).json({ error: 'Internal server error' });
                return [3 /*break*/, 5];
            case 5: return [2 /*return*/];
        }
    });
}); });
// Admin remove points
app.post('/api/admin/points/remove', function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var _a, userId, points, reason, adminId, profile, activityPoint, error_10;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _b.trys.push([0, 4, , 5]);
                _a = req.body, userId = _a.userId, points = _a.points, reason = _a.reason, adminId = _a.adminId;
                return [4 /*yield*/, UserProfile.findOne({ uid: userId })];
            case 1:
                profile = _b.sent();
                if (!profile) {
                    return [2 /*return*/, res.status(404).json({ error: 'User not found' })];
                }
                activityPoint = new ActivityPoint({
                    userId: userId,
                    points: points,
                    reason: "[ADMIN] ".concat(reason),
                    type: 'penalty',
                    createdBy: adminId
                });
                return [4 /*yield*/, activityPoint.save()];
            case 2:
                _b.sent();
                // Update user's total points
                profile.activityPoints = Math.max(0, profile.activityPoints - points);
                return [4 /*yield*/, profile.save()];
            case 3:
                _b.sent();
                res.json({ success: true });
                return [3 /*break*/, 5];
            case 4:
                error_10 = _b.sent();
                console.error('Error removing admin points:', error_10);
                res.status(500).json({ error: 'Internal server error' });
                return [3 /*break*/, 5];
            case 5: return [2 /*return*/];
        }
    });
}); });
// Admin delete user
app.delete('/api/admin/user/:uid', function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var uid, profile, error_11;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 5, , 6]);
                uid = req.params.uid;
                return [4 /*yield*/, UserProfile.findOne({ uid: uid })];
            case 1:
                profile = _a.sent();
                if (!profile) {
                    return [2 /*return*/, res.status(404).json({ error: 'User not found' })];
                }
                // Prevent deletion of admin users
                if (profile.role === 'admin') {
                    return [2 /*return*/, res.status(403).json({ error: 'Cannot delete admin users' })];
                }
                // Delete user's activity points first
                return [4 /*yield*/, ActivityPoint.deleteMany({ userId: uid })];
            case 2:
                // Delete user's activity points first
                _a.sent();
                // Delete user profile
                return [4 /*yield*/, UserProfile.deleteOne({ uid: uid })];
            case 3:
                // Delete user profile
                _a.sent();
                console.log("User ".concat(profile.email, " (").concat(uid, ") deleted by admin"));
                res.json({ success: true, message: 'User deleted successfully' });
                return [3 /*break*/, 6];
            case 4: return [3 /*break*/, 6];
            case 5:
                error_11 = _a.sent();
                console.error('Error deleting user:', error_11);
                res.status(500).json({ error: 'Internal server error' });
                return [3 /*break*/, 6];
            case 6: return [2 /*return*/];
        }
    });
}); });
// Daily claim
app.post('/api/claim/:uid/:claimType', function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var _a, uid, claimType, updateObj, error_11;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _b.trys.push([0, 2, , 3]);
                _a = req.params, uid = _a.uid, claimType = _a.claimType;
                updateObj = {};
                updateObj["dailyClaims.".concat(claimType)] = new Date();
                return [4 /*yield*/, UserProfile.findOneAndUpdate({ uid: uid }, updateObj)];
            case 1:
                _b.sent();
                res.json({ success: true });
                return [3 /*break*/, 3];
            case 2:
                error_11 = _b.sent();
                console.error('Error recording daily claim:', error_11);
                res.status(500).json({ error: 'Internal server error' });
                return [3 /*break*/, 3];
            case 3: return [2 /*return*/];
        }
    });
}); });
// Add activity point
app.post('/api/activity', function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var _a, userId, points, reason, type, createdBy, activityPoint, profile, error_12;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _b.trys.push([0, 5, , 6]);
                _a = req.body, userId = _a.userId, points = _a.points, reason = _a.reason, type = _a.type, createdBy = _a.createdBy;
                activityPoint = new ActivityPoint({
                    userId: userId,
                    points: points,
                    reason: reason,
                    type: type,
                    createdBy: createdBy
                });
                return [4 /*yield*/, activityPoint.save()];
            case 1:
                _b.sent();
                return [4 /*yield*/, UserProfile.findOne({ uid: userId })];
            case 2:
                profile = _b.sent();
                if (!profile) return [3 /*break*/, 4];
                if (type === 'earned' || type === 'bonus') {
                    profile.activityPoints += points;
                }
                else if (type === 'spent' || type === 'penalty') {
                    profile.activityPoints = Math.max(0, profile.activityPoints - points);
                }
                return [4 /*yield*/, profile.save()];
            case 3:
                _b.sent();
                _b.label = 4;
            case 4:
                res.json({ success: true });
                return [3 /*break*/, 6];
            case 5:
                error_12 = _b.sent();
                console.error('Error adding activity point:', error_12);
                res.status(500).json({ error: 'Internal server error' });
                return [3 /*break*/, 6];
            case 6: return [2 /*return*/];
        }
    });
}); });
// Start server
var startServer = function () { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, connectMongoDB()];
            case 1:
                _a.sent();
                app.listen(PORT, function () {
                    console.log("\uD83D\uDE80 MongoDB API Server running on http://localhost:".concat(PORT));
                    console.log("\uD83D\uDCCA Test endpoint: http://localhost:".concat(PORT, "/api/test"));
                });
                return [2 /*return*/];
        }
    });
}); };
startServer().catch(function (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
});
