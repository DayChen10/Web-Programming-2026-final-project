import mongoose from "mongoose";

// MongoDB會自動產生_id鍵
const userSchema = new mongoose.Schema(
    {
        username: {type: String, required: true, unique: true},
        password: {type: String, required: true},
        admin: {type: Boolean, default: false}
    },
    {
        timestamps: true
    }
);

export default mongoose.model("User", userSchema, "Users");
