import mongoose from "mongoose";

// MongoDB會自動產生_id鍵
const gameSchema = new mongoose.Schema(
    {
        id: {type: String},
        name: {type: String, required: true},
        image: {type: String, default: "https://dummyimage.com/1920x1080/a7b3b5/ffffff.png&text=Game+Image"},
        price: {type: Number, required: true},
        description: {type: String, default: ""},
        author: {type: String, default: "UnknownUser"},
        authorid: {type: mongoose.Schema.Types.ObjectId, ref: "User"}
    },
    {
        timestamps: true
    }
);

export default mongoose.model("Game", gameSchema, "Games");
