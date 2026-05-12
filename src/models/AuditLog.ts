import mongoose, { Document, Schema } from 'mongoose';

export interface IAuditLog extends Document {
    actor: string;
    action: string;
    targetUser: string;
    details?: string;
}

const auditLogSchema = new Schema<IAuditLog>(
    {
        actor: { type: String, required: true },
        action: { type: String, required: true },
        targetUser: { type: String, required: true },
        details: { type: String },
    },
    { timestamps: true }
);

const AuditLog = mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', auditLogSchema);
export default AuditLog;
