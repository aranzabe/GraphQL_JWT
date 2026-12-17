import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    id: { type: Number },
    nombre: { type: String },
    edad: { type: Number },
    roles: { type: Array, default: [] }
}, { collection: 'usuarios', versionKey: false });

const UserModel = mongoose.model('User', userSchema);

export default UserModel;
