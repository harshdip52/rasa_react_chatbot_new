from typing import Any, Text, Dict, List
from rasa_sdk import Action, Tracker
from rasa_sdk.executor import CollectingDispatcher
import random

from rasa_sdk.events import SlotSet
from db_connection import create_connection

class ActionHelloWorld(Action):

    def name(self) -> Text:
        return "action_hello_world"

    def run(self, dispatcher: CollectingDispatcher,
            tracker: Tracker,
            domain: Dict[Text, Any]) -> List[Dict[Text, Any]]:
    
        replie = [
            'Hello World!',
            'Hi there! How can I assist you today?',
            'Greetings! What can I do for you?',
            'Hey! Need any help?'
        ]
        dispatcher.utter_message(text=random.choice(replie))

        return []
    

class ActionGoodbye(Action):

    def name(self)->Text:
        return "action_goodbye"
    
    def run(self,dispatcher:CollectingDispatcher,tracker:Tracker, domain:Dict[Text,Any])->List[Dict[Text,Any]]:
        
        dispatcher.utter_message(text="Goodbye! Have a great day ahead.")
        
        return []
    
class ActionBotName(Action):
    def name(self)->Text:
        return "action_bot_name"
    
    def run(self,dispatcher:CollectingDispatcher,tracker:Tracker, domain:Dict[Text,Any])->List[Dict[Text,Any]]:

        replie = [
            'I am YASH, your lovely bot and personal assistant.',
            'My name is YASH, and I am here to assist you with anything you need.',
            'You can call me YASH, your friendly bot ready to help you out.',
            'I go by the name YASH, your very own personal assistant bot.'
        ]
        dispatcher.utter_message(text=random.choice(replie))
        return []
        # dispatcher.utter_message(text="I am YASH your Lovely  Bot, your very very personal assistant.")
        # return []


class ActionCapabilities(Action):
    def name(self)->Text:
        return "action_capabilities"
    
    def run(self,dispatcher:CollectingDispatcher,tracker:Tracker, domain:Dict[Text,Any])->List[Dict[Text,Any]]:

        replie = [
            'I can help you with various tasks such as answering questions, providing information, and assisting with your needs.',
            'My capabilities include answering queries, offering recommendations, and assisting with various tasks.',
            'I am designed to assist you with a wide range of tasks, including answering questions and providing information.',
            'I can help you by answering your questions, providing useful information, and assisting with different tasks.'            
        ]
        dispatcher.utter_message(text=random.choice(replie))
        return []
    
class ActionStoreLead(Action):
    def name(self)->Text:
        return "action_store_lead"
    
    def run(self,dispatcher:CollectingDispatcher,tracker:Tracker,domain:Dict[Text,Any])->List[Dict[Text,Any]]:
        name = tracker.get_slot('name')
        email = tracker.get_slot('email')
        phone = tracker.get_slot('phone')
        text = tracker.get_slot('text')  # Changed from message to text
        
        print(f"Storing lead: {name}, {email}, {phone}, {text}")
        
        # Validate that we have at least name and one contact method
        if not name or (not email and not phone):
            dispatcher.utter_message(text="I need at least your name and either email or phone number to store your information.")
            return []
        
        connection = create_connection()
        if connection:
            try:
                cursor = connection.cursor()
                sql = "INSERT INTO leads (name, email, phone, message) VALUES (%s, %s, %s, %s)"
                values = (name, email, phone, text)
                cursor.execute(sql, values)
                connection.commit()
                cursor.close()
                connection.close()
                dispatcher.utter_message(text=f"Thanks {name}! Your information has been saved successfully. We'll get back to you soon.")
            except Exception as e:
                print(f"Database error: {e}")
                dispatcher.utter_message(text="Sorry, there was an error saving your information. Please try again.")
        else:
            dispatcher.utter_message(text="Sorry, could not connect to the database. Please try again later.")
        
        return [SlotSet("name", None), SlotSet("email", None), SlotSet("phone", None), SlotSet("text", None)]
    
class ActionFetchLead(Action):
    def name(self)->Text:
        return "action_fetch_lead"
    
    def run(self,dispatcher:CollectingDispatcher,tracker:Tracker,domain:Dict[Text,Any])->List[Dict[Text,Any]]:
        connection = create_connection()
        if connection:
            cursor = connection.cursor()
            cursor.execute("SELECT name, email, phone FROM leads ORDER BY id DESC LIMIT 5")
            results = cursor.fetchall()
            cursor.close()
            connection.close()

            if results:
                msg = "\n".join([f"👤 {r[0]} | ✉️ {r[1]} | 📞 {r[2]}" for r in results])
                dispatcher.utter_message(text=f"Here are your recent leads:\n{msg}")
            else:
                dispatcher.utter_message(text="No leads found in the database.")
        else:
            dispatcher.utter_message(text="Database connection error.")
        
        return []
    
class ActionDefaultFallback(Action):
    def name(self) -> Text:
        return "action_default_fallback"
    
    def run(self, dispatcher: CollectingDispatcher,
            tracker: Tracker,
            domain: Dict[Text, Any]) -> List[Dict[Text, Any]]:
        
        dispatcher.utter_message(text="I'm sorry, I didn't understand that. Could you please rephrase?")
        
        return []