import xmlrpc.client
import datetime

proxy = xmlrpc.client.ServerProxy("http://localhost:8000/RPC2")


# add new topic or notes to existing topics
def addTopic():

    topic = str(input("Give topic name: "))

    ## user has to enter topic name. Strip() method removes spaces before and after text
    #Source: https://stackoverflow.com/questions/4113716/remove-characters-from-beginning-and-end-or-only-end-of-line
    while topic.strip() == "":
        topic = str(input("Give topic name: "))

    note= str(input("Give note: "))
    while note.strip() == "":
        note= str(input("Give note: "))
    
    text = str(input("Give text: "))
    while topic.strip() == "":
        text = str(input("Give text: "))
    
    today = proxy.today()
    # convert the ISO8601 string to a datetime object
    converted = datetime.datetime.strptime(today.value, "%Y%m%dT%H:%M:%S")
    
    timestamp = converted.strftime("%d.%m.%Y, %H:%M")
    
    # call addXML function that adds inputs to xml file
    result= proxy.addXML(topic,note,text,timestamp)


    # print Note added on success and Failed to add note if something goes wrong
    if result:
        print("Note added")
    else:
        print("Failed to add note")

    print()

    return


# If the user wants to see all topics, the lower function is used,
def listTopics():  

    #calling viewAllTopics function that returns all topics
    topicsArray=proxy.viewAllTopics()

    # if array is empty, print no topics
    if topicsArray == []:
        print("No topics")
        print()
        return
    
    print()
    print("--List of All topics--")
    # go through the topicsArray and print each topic
    for i in topicsArray:
        print(i)
    
    print()
    return

def viewTopic(topic):
    print()

    notesArray=proxy.viewTopicContent(topic)
    # if notesArray is empty or does not exist, print message and return
    if not notesArray:
        print("This topic does not exist.")
        print()
        return
    
    #print topic content  
    for i, j,k  in notesArray:
        
        print("Note:",i)
        print("Text:",j)
        print("Timestamp:",k)
        print()
    return


def main():

    # initializing userInput for while loop
    userInput= None
    
    while userInput != "/quit":
    
        print("'/list topics' to view all topics")
        print("'/view <topic>' to View contents of single topic")
        print("'/add' to add new topic")
        print("'/quit' to exit")
        print()
        userInput=input("Enter input: ")
    
        
        #  in which case /LIST TOPICS written in uppercase also works.
        if userInput.lower() == "/list topics":
            # call the listTopics function, which lists all topics
            listTopics()


        # return contents of the XML database based on the given topic
        elif userInput.startswith("/view"):

            # /view = [0] <topic> = [1] 
            splitParts= userInput.split(" ", 1)

            if len(splitParts) == 2:
                topic= splitParts[1]
                viewTopic(topic)
            else:
                print("usage: /view <topic>")

        # add new topics
        elif userInput.startswith("/add"):
            addTopic()

        # /quit to quit
        elif userInput.lower() == "/quit":
            print("Thank you for using the program.")
            break
        
        # if user writes something else print 'Unknown command'
        else:
            print("Unknown command")

    return

# call main function
main()