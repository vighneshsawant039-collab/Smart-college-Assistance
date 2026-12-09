
import mongoose from "mongoose"

const connectdb = async () => {
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is missing from the environment");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("mongodb connected successful");
};

export default connectdb;
