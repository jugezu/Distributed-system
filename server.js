//help:  https://www.youtube.com/watch?v=_O-JheIGKko
import net from 'node:net';
import colors from '@colors/colors';


//colors: https://www.npmjs.com/package/@colors/colors
//slice: https://mimo.org/glossary/javascript/array-slice

//acivate colors
colors.enable();

// array for clients
const clients=[]

//this is tcp server
const server=net.createServer((socket) =>{

    // message to server
    console.log("A client connencted")

    // client id is length of the clients array +1
    const clientId= clients.length+1

    //user information
    clients.push({
        id: clientId,
        socket,
        username: null,
        channel: "general"  //default channel
    })
    
    // no need to show this to user
    //socket.write(`ID-${clientId}\n`)

    socket.on("data", (clientData) =>{
        const messages= clientData.toString().split("\n")
        //find sender
        const sender = clients.find(c => c.socket === socket)


        messages.forEach(message =>{

            if (message.startsWith("USERNAME:")) {

                //Split name: USERNAME:randomNameHere from : and take the actual username
                const name = message.split(":")[1]?.trim()

                //checking if given username already exists
                const nameCheck= clients.find(c => c.username === name)

                //if so, disconnect
                if(nameCheck){
                    socket.write(`Username '${name}' already exists`)
                    socket.end()
                    return
                }

                const clientObj = clients.find(c => c.socket === socket)
                clientObj.username = name
                
                console.log(`Client ${clientObj.id} name: ${name}`)

                // message to other users in general channel
                clients.forEach(client =>{                              
                if (client.socket !== socket && client.channel === "general") {
                    client.socket.write(`${sender.username} joined channel general`.yellow)
                }
            })
            return;
        }


           // handle joining to other channels
        if(message.startsWith("JOIN")){
            const channel= message.split(":")[1]?.trim()

            // this should never happen but just in case it does
            if(!channel){
                socket.write("Error: No channel specified")
                return;
            }

            const oldChannel=sender.channel
            sender.channel=channel
            //only for the sender
            socket.write(`Joined channel ${channel}`.yellow)

            // send message to others in the channel the user joined
            clients.forEach(client =>{                              
                if (client.socket !== socket && client.channel === channel) {
                    client.socket.write(`${sender.username} joined channel ${channel}`.yellow)

                }
            })
            // send message to users in the old channel that the user left
            clients.forEach(client =>{                              
                if (client.socket !== socket && client.channel === oldChannel) {
                    client.socket.write(`${sender.username} left channel ${oldChannel}`.yellow)

                }
            })
            return;
        }

        //handle private messaging
        if(message.startsWith("MSG:")){

            //                    [0]  [1]     [2]
            // message should be /msg <user> <message>
            const parts= message.split(":")
            const userName= parts[1]
            const privateMessage= parts.slice(2).join(":")

            // find the user to whom the message should be sent
            const user = clients.find(c => c.username === userName)

            // checking if the user exists
            if(!user){
                socket.write(`User '${userName}' not found`.red)
                return
            }

            // if it does, send the message
            user.socket.write(`${sender.username}: ${privateMessage}`.magenta)
            return
        }


       
        // normal messaging
        // send message to others in the same channel
        clients.forEach(client =>{

            const text= message.trim()
            //checking if user tries to send empty message.
            if(text==="\n"){
                return
            }
            // send a message to other users in the same channel
            if(client.socket !== socket && client.channel === sender.channel){
                client.socket.write(`${message.trim()}\n`)
            }
        })
    })

    socket.on("end", () => {

        // fetching client object from client side
        const clientObj = clients.find(c => c.socket === socket)

        // if not found, return
        if(!clientObj){
            return
        }
        
        const name= clientObj.username
        console.log(`User ${name} disconnected`.red)

        // message all users regardless of their channel
        clients.forEach(client =>{
            
            if(client.socket !== socket){
                client.socket.write(`User ${name} disconnected`.red)
            }
        })

        //Then the user need to be removed from the existing list
    

        //help: https://www.w3schools.com/jsref/jsref_indexof.asp
        // find user index in list
        const index= clients.indexOf(clientObj)
        
        //  indexOf function returns -1 if it does not find a match
        if(index !== -1){

            //splice is better than delete: https://www.w3schools.com/js/js_array_methods.asp
            // first parameter selects the position and the second how many elements are removed. 
            clients.splice(index,1)

        }
            
       }) 
    })

    // this catches errors if the server for example crashes
    socket.on("error", (err) => {
        console.log(`Client ${clientId} error:`, err.message)
    });

    

})

// open the server on port 5000
server.listen(5000,"localhost", ()=>{
    console.log("server listening on port 5000")
})

