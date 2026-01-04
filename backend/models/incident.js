const mongoose = require('mongoose');

const IncidentSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    amrNumber: { type: String, required: true, trim: true, unique: true },
    priority: { type: String, enum: ['Low', 'Medium', 'High'], required: true },
    status: { type: String, enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED'], default: 'OPEN' },
    rca: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
});

// Provide a virtual `id` that maps to _id
IncidentSchema.virtual('id').get(function () {
    return this._id.toHexString();
});

IncidentSchema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: function (doc, ret) { delete ret._id; }
});

const Incident = mongoose.model('Incident', IncidentSchema);
module.exports = Incident;
