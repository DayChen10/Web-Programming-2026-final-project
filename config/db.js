import mongoose from "mongoose";
import dotenv from 'dotenv';
dotenv.config();

const connectDB = async() => {
    try{
        mongoose.pluralize(null);
        const conn = await mongoose.connect(process.env.MONGODB_URI, {
            dbName: 'Database00'
        });
        console.log(`MongoDB Atlas 資料庫連線成功：${conn.connection.host}`);
    }
    catch (error){
        console.error(`資料庫連線失敗：${error.message}`);
        process.exit(1);
    }
};

export default connectDB;
