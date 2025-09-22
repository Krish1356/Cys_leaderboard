from flask import Flask, request, jsonify, render_template, redirect, session, Blueprint
from functools import wraps
import os
from os import environ, getenv
import firebase_admin
from firebase_admin import credentials, db
import json
from werkzeug.security import generate_password_hash, check_password_hash

# Create Blueprint for API routes
api = Blueprint('api', __name__)

# Auth middleware
def requires_auth(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({"error": "Authentication required"}), 401
        return f(*args, **kwargs)
    return decorated

def requires_lead_role(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({"error": "Authentication required"}), 401
        if session.get('role') != 'lead':
            return jsonify({"error": "Lead role required"}), 403
        return f(*args, **kwargs)
    return decorated

# Auth routes
@api.route('/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    
    # TODO: Replace with real user database
    # For demo purposes
    if username == 'lead' and password == 'cyscom':
        session['user_id'] = 'lead_user_id'
        session['username'] = username
        session['role'] = 'lead'
        return jsonify({"user": {"username": username, "role": "lead"}}), 200
    elif username == 'viewer' and password == 'cyscom':
        session['user_id'] = 'viewer_user_id'
        session['username'] = username
        session['role'] = 'viewer'
        return jsonify({"user": {"username": username, "role": "viewer"}}), 200
    
    return jsonify({"error": "Invalid credentials"}), 401

@api.route('/auth/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({"message": "Logged out successfully"}), 200

@api.route('/auth/status', methods=['GET'])
def auth_status():
    if 'user_id' in session:
        return jsonify({
            "authenticated": True,
            "user": {
                "username": session.get('username'),
                "role": session.get('role')
            }
        }), 200
    return jsonify({"authenticated": False}), 200

# Leaderboard routes
@api.route('/leaderboard', methods=['GET'])
def get_leaderboard():
    # Reuse the existing function to fetch leaderboard data
    all_acts = [
        Act(i, f"ACT {i} - {CURRENT_ACT_YEAR - END_ACT + i}")
        for i in range(END_ACT, START_ACT, -1)
    ]
    
    # Convert Acts to JSON-serializable format
    acts_data = []
    for act in all_acts:
        act_data = {
            "num": act.num,
            "name": act.name,
            "cabinet": act.cabinet,
            "members": act.members
        }
        acts_data.append(act_data)
    
    return jsonify({"acts": acts_data}), 200

# Content Management routes (lead only)
@api.route('/content/update', methods=['POST'])
@requires_lead_role
def update_content():
    data = request.get_json()
    # Process and save content update
    # This is a placeholder - implement actual content updating logic
    return jsonify({"message": "Content updated successfully"}), 200

@api.route('/leaderboard/update', methods=['POST'])
@requires_lead_role
def update_leaderboard():
    data = request.get_json()
    # Process and save leaderboard update
    # This is a placeholder - implement actual leaderboard updating logic
    return jsonify({"message": "Leaderboard updated successfully"}), 200

def init_api(app, db_ref, act_class, year, end_act, start_act):
    # Make these variables available to the API routes
    global all_leaderboards_ref, Act, CURRENT_ACT_YEAR, END_ACT, START_ACT
    all_leaderboards_ref = db_ref
    Act = act_class
    CURRENT_ACT_YEAR = year
    END_ACT = end_act
    START_ACT = start_act
    
    # Register the blueprint
    app.register_blueprint(api, url_prefix='/api')
    
    # Set up session secret
    app.secret_key = os.environ.get('SECRET_KEY', 'dev-secret-key')