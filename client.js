//help with this file: https://www.youtube.com/watch?v=-Eq5Yz8Xh84

import net from 'node:net';
import * as readline from 'node:readline';
import colors from '@colors/colors';

// colors: https://www.npmjs.com/package/@colors/colors
colors.enable();


// init rl
const rl=readline.createInterface({
    input: process.stdin,
    output: process.stdout
})

//let clientId=null
let username=""
//let client=null
let currentChannel= "general"

// set nickname
rl.question("Enter username: ",(name)=>{

    username=name.trim()

    // connect to the server
    const client = net.createConnection({ port: 5000 }, () => {

    // clear row and place cursor to start
    readline.clearLine(process.stdout, 0)
    readline.cursorTo(process.stdout, 0)

    // 'connect' listener.
    console.log(`${username} connected to server`.yellow)
    console.log("Default channel: general".gray)
    console.log("/help to list available commands".cyan)
    client.write(`USERNAME:${username}\n`)
    
    //set username as prompt
    rl.setPrompt(`${username}: `)
    rl.prompt()
    });

    

    client.on("data", (data) =>{
        //split the text from newline
        const lines= data.toString().split("\n")

        // remove lines that are only spaces and remove whitespaces
        .filter(line => line.trim() !== "")

        //if the no text return
        if (lines.length === 0){
            return
        } 

        lines.forEach(line => {

            // clear row and place cursor to start
            readline.clearLine(process.stdout, 0)
            readline.cursorTo(process.stdout, 0)

            // if console.log was used here it would add extra newline sometimes
            process.stdout.write(line + "\n")

            rl.prompt(true)
        })

        
    });


    rl.on("line", (message) => {

        // clear row and place cursor to start
        readline.clearLine(process.stdout, 0)
        readline.cursorTo(process.stdout, 0)

        // checking if user uses any of the / commands
        if(message.startsWith("/")){
            handleCommand(message)
            rl.prompt()
            return;
        }

        client.write(`${username}: ${message}\n`)
        rl.prompt()
    });

    //close readline
    client.on('end', () => {
        console.log('disconnected from server')
        rl.close()
    });

    // if error occurs just console log it
    client.on("error", (err) => {
        console.log("Connection error:", err.message)
    });

    rl.on("close", () => {
        process.exit(0)
    });

    
    // this function handles different user commands:
    // /join, /quit and /msg /help
    const handleCommand = (input)=> {
        const [command, ...args] = input.split(" ")

        switch(command){

            // Log out
            case "/quit":
                client.end()    // close connection
                break;
            
            // Join 
            case "/join":

                // checking if user gives any arguments or if is missing
                if(!args[0] || args[0].trim() === ""){
                    console.log("Usage: /join <channel name>".blue)
                    return
                }

                const newChannel = args[0].trim()
                currentChannel=newChannel

                client.write(`JOIN:${currentChannel}\n`)
                break;

            // private messaging
            case "/msg":
                const target= args[0]
                const message= args.slice(1).join(" ")

                // checking that user provides username and message
                if(!target || !message){
                    console.log("Usage: /msg <user> <message>".blue)
                    return
                }
                client.write(`MSG:${target}:${message}\n`)

                break;

            // show commands
            case "/help":
                console.log("1. /msg to send private messages. Private messages appear in this color.".magenta)
                console.log("2. /join to change channels.". yellow)
                console.log("3. /quit to disconnect from the server.".red)
                break;

            // if user writes something else starting with / show Unknown command
            default:
                console.log("Unknown command".red)
        }
    }
    rl.prompt() 

})
