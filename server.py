from xmlrpc.server import SimpleXMLRPCServer
from xmlrpc.server import SimpleXMLRPCRequestHandler
import datetime
import xmlrpc.client
import xml.etree.ElementTree as ET
import os
from socketserver import ThreadingMixIn

# XML file name
XMLFile = "data.xml"

# Restrict to a particular path.
class RequestHandler(SimpleXMLRPCRequestHandler):
    rpc_paths = ('/RPC2',)

# The SimpleXMLRPCServer does not handle request
# concurrently but this can be fixed with ThreadingMixIn 
# Source: https://stackoverflow.com/questions/1589150/python-xmlrpc-with-concurrent-requests
class RPCThreading(ThreadingMixIn,SimpleXMLRPCServer):
    pass

# Create server
with RPCThreading(('localhost', 8000),
                        requestHandler=RequestHandler) as server:
    server.register_introspection_functions()

    # used to create timestamp
    def today():
        today = datetime.datetime.today()
        return xmlrpc.client.DateTime(today)
    
    server.register_function(today, "today")


    # create new XML file and add notes it
    def addXML(topic, note, text, timestamp):

        # check if xml file exists already. If not create new 
        if not os.path.exists(XMLFile):
            root = ET.Element("data")
            tree = ET.ElementTree(root)

        else:
            tree = ET.parse('data.xml')
            root = tree.getroot()
        

        # initialize topicElement
        topicElement=None

        # search topic
        for i in root.findall("topic"):
            if i.get("name") == topic:
                topicElement = i
                break

        
        if topicElement == None:
            # using SubElement() function to create new sub-elements for a given element
            topicElement=ET.SubElement(root, "topic", {"name": topic})

        note_element = ET.SubElement(topicElement, "note", {"name": note})

        ET.SubElement(note_element, "text").text = text
        ET.SubElement(note_element, "timestamp").text = timestamp

        tree.write(XMLFile)
        return True

    server.register_function(addXML, "addXML")


    # return list of topics to the client.
    def viewAllTopics():

        # if xml does not exist, return empty array
        if not os.path.exists(XMLFile):
            print("No topics")
            return []
        
        tree = ET.parse(XMLFile)
        root = tree.getroot()

        # initialize empty array for topics
        topicsArray= []

        # find all topics 
        for j in root.findall("topic"):
            topicsArray.append(j.get("name"))            
        
        # return topicsArray to client 
        return topicsArray
    
    server.register_function(viewAllTopics, "viewAllTopics")


    # fetch all data inside one topic that user has requested
    def viewTopicContent(topic):

        # if the xml file does not exist, return empty array
        if not os.path.exists(XMLFile):
            print("No data ")
            return []
        
        tree = ET.parse(XMLFile)
        root = tree.getroot()

        # initialize empty array for notes
        notesArray=[]

        # go through all topics
        for j in root.findall("topic"):

            # when or if the right topic is found:
            if j.get("name")== topic:
                
                # add all names, text and timestamps to notesArray list
                for note in j.findall("note"):
                    name= note.get("name")
                    text= note.find("text").text
                    timestamp= note.find("timestamp").text

                    notesArray.append((name,text,timestamp))
        return notesArray
    server.register_function(viewTopicContent, "viewTopicContent")

    print("Listening on port 8000...")
    # Run the server's main loop
    server.serve_forever()

# other sources:

# https://docs.python.org/3/library/xml.etree.elementtree.html
# https://docs.python.org/3/library/xmlrpc.server.html#module-xmlrpc.server
# https://docs.python.org/3/library/xmlrpc.client.html#module-xmlrpc.client
