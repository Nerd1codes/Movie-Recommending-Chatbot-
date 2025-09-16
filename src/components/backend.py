from flask import Flask, request, jsonify
from flask_cors import CORS
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
from collections import defaultdict
from nltk.tokenize import word_tokenize
from nltk.corpus import stopwords
import nltk
import requests
import logging
from transformers import pipeline
from dotenv import load_dotenv
import os

# Load environment variables from .env
load_dotenv()

TRAKT_CLIENT_ID = os.getenv("TRAKT_CLIENT_ID")
TRAKT_CLIENT_SECRET = os.getenv("TRAKT_CLIENT_SECRET")

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Download NLTK resources
nltk.download('punkt')
nltk.download('stopwords')
nltk.download('wordnet')

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Initialize Hugging Face emotion classification pipeline
emotion_classifier = pipeline("text-classification", model="bhadresh-savani/distilbert-base-uncased-emotion")

# Mapping emotions to multiple genres
emotion_to_genre = {
    "joy": ["comedy", "adventure", "family"],
    "sadness": ["drama", "romance", "documentary"],
    "anger": ["action", "thriller", "crime"],
    "fear": ["horror", "thriller", "mystery"],
    "surprise": ["adventure", "fantasy", "sci-fi"],
    "love": ["romance", "drama", "comedy"],
    "hope": ["fantasy", "adventure", "drama"]
}

# Initialize VADER sentiment analyzer
analyzer = SentimentIntensityAnalyzer()

TRAKT_API_URL = "https://api.trakt.tv"



def preprocess_text(text):
    """Preprocess the text by tokenizing, removing stopwords, and lemmatizing."""
    stop_words = set(stopwords.words('english'))
    tokens = word_tokenize(text.lower())
    filtered_tokens = [word for word in tokens if word.isalnum() and word not in stop_words]
    lemmatizer = nltk.WordNetLemmatizer()
    lemmatized_tokens = [lemmatizer.lemmatize(token) for token in filtered_tokens]
    return lemmatized_tokens

def map_emotions_to_genre(top_emotion):
    """Map the top emotion to multiple genres."""
    if top_emotion in emotion_to_genre:
        return emotion_to_genre[top_emotion]
    return []

def fetch_movies_from_trakt(genres):
    """Fetch top 3 movies from Trakt API based on genres."""
    movies = []
    headers = {
        "Content-Type": "application/json",
        "trakt-api-version": "2",
        "trakt-api-key": TRAKT_CLIENT_ID
    }
    
    for genre in genres:
        url = f"{TRAKT_API_URL}/movies/popular"
        params = {
            "genres": genre,
            "limit": 3
        }
        logger.info(f"Fetching movies for genre: {genre}")
        
        try:
            response = requests.get(url, headers=headers, params=params)
            logger.info(f"API Response Status Code: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                for movie in data[:3]:
                    movie_details = {
                        "title": movie.get("title"),
                        "year": movie.get("year"),
                        "imdb_id": movie.get("ids", {}).get("imdb"),
                        "genre": genre  # Add genre to movie details
                    }
                    movies.append(movie_details)
                    logger.info(f"Added movie: {movie_details['title']}")
            else:
                logger.error(f"Failed to fetch movies for genre '{genre}'. Status code: {response.status_code}")
        except Exception as e:
            logger.error(f"Error fetching movies for genre '{genre}': {str(e)}")
            
    return movies

@app.route('/analyze', methods=['POST'])
def analyze():
    """Analyze the user's statement and recommend movies."""
    logger.info("Request received")
    logger.info(f"Request data: {request.get_data()}")
    logger.info(f"Request JSON: {request.get_json(silent=True)}")
    
    try:
        data = request.json
        if not data or 'statement' not in data:
            return jsonify({"error": "No statement provided"}), 400
            
        statement = data['statement']
        logger.info(f"Processing statement: {statement}")
        
        # Sentiment analysis
        sentiment_scores = analyzer.polarity_scores(statement)
        
        # Emotion detection
        emotion_results = emotion_classifier(statement)
        top_emotion = emotion_results[0]['label']  # Get the top emotion
        
        # Genre recommendation
        preferred_genres = map_emotions_to_genre(top_emotion)
        
        # Fetch movies
        movies = fetch_movies_from_trakt(preferred_genres)
        
        # Format movie recommendations without the description
        movie_recommendations = "\n".join(
            [f"{i+1}. {movie['title']} ({movie['year']})\n   **Genre:** {movie['genre']}\n"
             for i, movie in enumerate(movies)]
        )
        
        # Format the chatbot's response
        chatbot_message = f"You seem to be feeling {top_emotion}. Here are some movies you might like:\n\n{movie_recommendations}"
        
        response = {
            "sentiment": sentiment_scores,
            "top_emotion": top_emotion,
            "genres": preferred_genres,
            "movies": [{"title": movie["title"], "year": movie["year"], "genre": movie["genre"]} for movie in movies],  # Exclude description
            "chatbot_message": chatbot_message  # Include the formatted message
        }
        
        logger.info("Successfully processed request")
        return jsonify(response)
        
    except Exception as e:
        logger.error(f"Error processing request: {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.after_request
def after_request(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
    response.headers.add('Access-Control-Allow-Methods', 'GET,POST')
    return response

if __name__ == "__main__":
    app.run(debug=True)