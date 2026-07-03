"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.S3StorageAdapter = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const fs = __importStar(require("fs"));
class S3StorageAdapter {
    client;
    bucket;
    constructor() {
        const endpoint = process.env.S3_ENDPOINT || '';
        const region = process.env.S3_REGION || 'us-east-1';
        const accessKeyId = process.env.S3_ACCESS_KEY_ID || '';
        const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY || '';
        this.bucket = process.env.S3_BUCKET || 'node-x-bucket';
        const s3Config = {
            region,
            credentials: {
                accessKeyId,
                secretAccessKey
            }
        };
        if (endpoint) {
            s3Config.endpoint = endpoint;
            s3Config.forcePathStyle = true; // Required for MinIO / LocalStack / R2 compatibility
        }
        this.client = new client_s3_1.S3Client(s3Config);
    }
    async saveFile(fileId, sourcePath) {
        const fileStream = fs.createReadStream(sourcePath);
        const stats = await fs.promises.stat(sourcePath);
        await this.client.send(new client_s3_1.PutObjectCommand({
            Bucket: this.bucket,
            Key: fileId,
            Body: fileStream,
            ContentLength: stats.size
        }));
        // Delete temporary source file
        await fs.promises.unlink(sourcePath).catch(() => { });
        return fileId;
    }
    async getFileStream(fileId, range) {
        let rangeHeader = undefined;
        if (range) {
            rangeHeader = `bytes=${range.start}-${range.end}`;
        }
        const response = await this.client.send(new client_s3_1.GetObjectCommand({
            Bucket: this.bucket,
            Key: fileId,
            Range: rangeHeader
        }));
        if (!response.Body) {
            throw new Error('S3 GetObject response body is empty');
        }
        return response.Body;
    }
    async deleteFile(fileId) {
        await this.client.send(new client_s3_1.DeleteObjectCommand({
            Bucket: this.bucket,
            Key: fileId
        }));
    }
    async getFileSize(fileId) {
        const response = await this.client.send(new client_s3_1.HeadObjectCommand({
            Bucket: this.bucket,
            Key: fileId
        }));
        return response.ContentLength || 0;
    }
}
exports.S3StorageAdapter = S3StorageAdapter;
