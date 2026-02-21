import mongoose from 'mongoose';

const opportunitySchema = mongoose.Schema(
    {
        programName: {
            type: String,
            required: true,
        },
        deadline: {
            type: Date,
            required: true,
        },
        eligibility: {
            type: String,
        },
        link: {
            type: String,
            required: true,
            unique: true,
        },
        source: {
            type: String,
            required: true,
        },
        status: {
            type: String,
            enum: ['Draft', 'Approved', 'Published'],
            default: 'Draft',
        },
        headline: {
            type: String,
        },
        caption: {
            type: String,
        },
        hashtags: {
            type: String,
        },
        imageUrl: {
            type: String,
        },
    },
    {
        timestamps: true,
    }
);

const Opportunity = mongoose.model('Opportunity', opportunitySchema);

export default Opportunity;
