import connectDB from "./config/db.js";
import { gameData } from "./data/gameData.js";
import { userData } from "./data/userData.js";
import Game from "./models/gameSchema.js";
import User from "./models/userSchema.js";

async function main() {
    try {
        await connectDB();

        //刪除舊有資料
        await User.deleteMany({});
        await Game.deleteMany({});
        
        //匯入User資料
        const createdUsers = await User.insertMany(userData);
        console.log('Inserted', createdUsers.length, 'user datas.');

        //建立username與_id對照表
        const userMap = {};
        createdUsers.forEach((user) => {
            userMap[user.username] = user._id;
        });

        //將個別Game資料中的author轉換為對應User的ObjectId，若找不到則返回UnknownUser
        const unknownUserId = userMap['UnknownUser'];
        const modifiedGameData = gameData.map((game) => ({
            ...game,
            author: userMap[game.author] || unknownUserId
        }));

        //匯入Game資料
        const createdGames = await Game.insertMany(modifiedGameData);
        console.log('Inserted', createdGames.length, 'game datas.');
    }
    catch (err){
        console.error(err);
    }
    finally {
        process.exit(0);
    }
}

main();
