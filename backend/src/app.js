import express from "express";
import {createServer} from "node:http";

import{Server} from "socket.io";

import mongoose from "mongoose";
import {connectToSocket} from "./controllers/socketManager.js";


import cors from "cors";
import userRoutes from "./routes/users.routes.js"

const app = express();
const server = createServer(app);
const io = connectToSocket(server);

app.set("port",(process.env.PORT | 8000))


app.use(cors({
    origin: "http://localhost:3000",
    credentials: true
}));
app.use(express.json({limit:"40kb"}));
app.use(express.urlencoded({limit:"40kb",extended:true}));

app.use("/api/v1/users",userRoutes);

const start =  async() =>{

    app.set("mongo_user")
    const connectionDB = await mongoose.connect("mongodb://zoomclone:Zoom124@ac-3aeum0t-shard-00-00.ecvi8eb.mongodb.net:27017,ac-3aeum0t-shard-00-01.ecvi8eb.mongodb.net:27017,ac-3aeum0t-shard-00-02.ecvi8eb.mongodb.net:27017/?ssl=true&replicaSet=atlas-vidfx2-shard-0&authSource=admin&appName=zoomclone");


    console.log(`MONGO Connected DB Host: ${connectionDB.connection.host}`)
    server.listen(app.get("port"),()=>{
        console.log("Listeneing on port 8000")
    })

}


start();