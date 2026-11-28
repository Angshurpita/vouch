// Sample Mongoose schema storing sensitive Indian financial data
import { Schema, model } from 'mongoose';

const UserProfileSchema = new Schema({
  userEmail: { type: String, required: true },
  phone: { type: String, required: true },
  panNumber: { type: String, required: false },
  dob: { type: Date }
});

export const UserProfile = model('UserProfile', UserProfileSchema);
