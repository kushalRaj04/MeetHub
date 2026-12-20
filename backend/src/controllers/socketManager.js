// import {Server} from "socket.io"

// let connections = {}
// let messages ={}
// let timeOnline={}


// export const connectToSocket = (server)=>{
//     const io = new Server(server,{
//         cors:{
//             origin:"*",
//             methods:["GET","POST"],
//             allowedHeaderrs:["*"],
//             credentials: true
//         }
//     });


//     io.on("connection",(socket) =>{
//         console.log("somethis is crceated")

//         socket.on("join-call",(path) => {
//             if (connections[path] === undefined){
//                 connections[path]=[]
//             }
//             connections[path].push(socket.id)

//             timeOnline[socket.id]=new Date();



//             for (let a=0; a< connections[path];a++){
//                 io.to(connections[path][a].emit("user-joined",socket.id,connections[path]))
//             }

//             if(messages[path]!= undefined){
//                 for (let a =0; a< messgages[path].length;++a){
//                     io.to(socket.id).emit("chat-message", messages[path][a]['data'],
//                         messages[path][a]['sender'],meassages[path][a]['socket-id-sender'])
                    
                    
//                 }
//             }
//         })
//         socket.on("signal",(told,message)=>{
//             io.to(told).emit("signal",socket.id,message);
//         })
//         socket.on("chat-messagae",(data,sender)=>{

//             const [matchingRoom,found]=Object.entries(connections)
//             .reduce(([room,isFound],[roomKey,roomValue])=>{

//                 if(!isFound && roomValue.includes(socket.id)){
//                     return[roomKey,true];
//                 }

//                 return[room,isFound];
//             },['',false]);

//             if(found === true ){
//                 if (messgaes[matchingRoom] === undefined){
//                     messages[matchingRoom] = []
//                 }
//               messgaes[matchingRoom].push({'sender':sender,"data":data , "socket-id-sender":socket.id})
//               console.log("message",matchingRoom, ":",sender,data)

//               connections[matchingRoom].forEach((elem) => {
//                 io.to(elem).emit("chat-message",data,sender,socket.id)

              

//               })
                
              

//             }
//             })

//             socket.on("disconnect",() =>{
//                 var difftime= Math.abs(timeOnline[socket.id] - new Date())


//                 var key 

//                 for(const [k,v] of JSON.parse(JSON.stringify(Object.entries(connections)))){

//                     for(let a=0; a< v.length; ++a) {
//                         if(v[a] == socket.id){
//                             key=k

//                             for(let a = 0; a<connections[key].length;++a){
//                                 io.to(connections[key][a]).emit('user-left',socket.id)
//                             }
//                             var index = connections[key].indexOf(socket.id)

//                             connections[key].splice(index,1)

//                             if(connections[key].length ===0){
//                                 delete connections[key]
//                             }
//                             }
//                         }
//                     }
                
//             })
//         })

//     return io;

//         }



import { Server } from "socket.io";

let connections = {};
let messages = {};
let timeOnline = {};

export const connectToSocket = (server) => {
    const io = new Server(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"],
            allowedHeaders: ["*"],
            credentials: true
        }
    });

    io.on("connection", (socket) => {

        console.log("Socket Connected :", socket.id);

        // ===========================
        // JOIN CALL
        // ===========================
        socket.on("join-call", (path) => {

            if (connections[path] === undefined) {
                connections[path] = [];
            }

            connections[path].push(socket.id);

            timeOnline[socket.id] = new Date();

            console.log("Room:", path);
            console.log("Users:", connections[path]);

            // Notify everyone in room
            for (let i = 0; i < connections[path].length; i++) {
                io.to(connections[path][i]).emit(
                    "user-joined",
                    socket.id,
                    connections[path]
                );
            }

            // Send previous chat messages
            if (messages[path] !== undefined) {

                for (let i = 0; i < messages[path].length; i++) {

                    io.to(socket.id).emit(
                        "chat-message",
                        messages[path][i].data,
                        messages[path][i].sender,
                        messages[path][i]["socket-id-sender"]
                    );
                }
            }
        });

        // ===========================
        // SIGNAL
        // ===========================
        socket.on("signal", (toId, message) => {
            io.to(toId).emit("signal", socket.id, message);
        });

        // ===========================
        // CHAT
        // ===========================
        socket.on("chat-message", (data, sender) => {

            const [matchingRoom, found] = Object.entries(connections).reduce(
                ([room, isFound], [roomKey, roomUsers]) => {

                    if (!isFound && roomUsers.includes(socket.id)) {
                        return [roomKey, true];
                    }

                    return [room, isFound];

                },
                ["", false]
            );

            if (found) {

                if (messages[matchingRoom] === undefined) {
                    messages[matchingRoom] = [];
                }

                messages[matchingRoom].push({
                    sender: sender,
                    data: data,
                    "socket-id-sender": socket.id
                });

                console.log(sender, ":", data);

                connections[matchingRoom].forEach((id) => {
                    io.to(id).emit(
                        "chat-message",
                        data,
                        sender,
                        socket.id
                    );
                });
            }

        });

        // ===========================
        // DISCONNECT
        // ===========================
        socket.on("disconnect", () => {

            console.log(socket.id, "Disconnected");

            delete timeOnline[socket.id];

            for (const room in connections) {

                const index = connections[room].indexOf(socket.id);

                if (index !== -1) {

                    connections[room].splice(index, 1);

                    connections[room].forEach((id) => {
                        io.to(id).emit("user-left", socket.id);
                    });

                    if (connections[room].length === 0) {
                        delete connections[room];
                        delete messages[room];
                    }

                    break;
                }
            }

        });

    });

    return io;
};