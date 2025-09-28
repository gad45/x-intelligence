#!/usr/bin/env python3

import json
import os
import asyncio
from aiohttp import web, ClientSession
import aiohttp_cors
import claude_code_sdk
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Claude SDK is used directly via its module functions

async def fetch_posts_from_apify():
    """Fetch posts from Apify dataset - last run only, no new scrapes"""
    url = "https://api.apify.com/v2/actor-tasks/gorogreg~twitter-scrap-ai/runs/last/dataset/items"
    params = {"token": os.getenv('APIFY_TOKEN', '')}
    
    async with ClientSession() as session:
        try:
            async with session.get(url, params=params) as response:
                if response.status == 200:
                    data = await response.json()
                    # Transform Apify data to our format
                    posts = []
                    for item in data[:100]:  # Limit to 100 posts
                        posts.append({
                            'id': item.get('id', ''),
                            'text': item.get('text', ''),
                            'authorName': item.get('author', {}).get('name', 'Unknown'),
                            'authorHandle': f"@{item.get('author', {}).get('userName', 'unknown')}",
                            'createdAt': item.get('createdAt', ''),
                            'url': item.get('url', ''),
                            'likes': item.get('likeCount', 0),
                            'retweets': item.get('retweetCount', 0),
                            'replies': item.get('replyCount', 0)
                        })
                    return posts
                else:
                    logger.error(f"Apify API error: {response.status}")
                    return []
        except Exception as e:
            logger.error(f"Error fetching from Apify: {e}")
            return []

async def filter_posts_with_claude(posts, filter_prompt):
    """Use Claude Code SDK to analyze and filter posts"""
    
    # Prepare the context for Claude
    posts_text = "\n\n".join([
        f"Post {i+1}:\nAuthor: {p['authorName']} ({p['authorHandle']})\nText: {p['text'][:500]}"
        for i, p in enumerate(posts)
    ])
    
    # Create prompt for Claude
    prompt = f"""Analyze these X (Twitter) posts and identify the most important ones based on this filter criteria: "{filter_prompt}"

Focus on posts that are:
- Directly relevant to the filter criteria
- Contain specific, actionable insights for professionals
- Have concrete examples or measurable outcomes
- Provide unique value beyond general observations

Posts to analyze:
{posts_text}

For each relevant post, return a JSON response with this EXACT structure:
{{
    "results": [
        {{
            "post_index": <number 0-based index>,
            "importance": <1-5 score>,
            "reason": "<1-2 sentence explanation of why this matters>",
            "summary": "<one-line summary of key insight>",
            "tags": ["tag1", "tag2", "tag3"]
        }}
    ]
}}

Only include posts scoring 3+ importance. Sort by importance descending."""

    try:
        # Use Claude Code SDK - collect all response messages
        messages = []
        async for message in claude_code_sdk.query(prompt=prompt):
            logger.info(f"Message type: {type(message)}")
            if hasattr(message, 'content'):
                # Extract text content from message
                for block in message.content:
                    if hasattr(block, 'text'):
                        messages.append(block.text)
                        logger.info(f"Added text: {block.text[:100]}...")
        
        # Combine all messages into response
        response = ' '.join(messages)
        logger.info(f"Full Claude response: {response[:500]}...")
        
        # Parse Claude's response
        try:
            # Extract JSON from response
            import re
            json_match = re.search(r'\{.*\}', response, re.DOTALL)
            if json_match:
                result_data = json.loads(json_match.group())
                
                # Map results back to original posts
                filtered = []
                for item in result_data.get('results', []):
                    idx = item['post_index']
                    if 0 <= idx < len(posts):
                        post = posts[idx].copy()
                        post['importance'] = item['importance']
                        post['reason'] = item['reason']
                        post['summary'] = item['summary']
                        post['tags'] = item.get('tags', [])
                        post['fullText'] = post['text']  # Include full text
                        filtered.append(post)
                
                return filtered
            else:
                logger.error("No JSON found in Claude response")
                return []
                
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse Claude response: {e}")
            return []
            
    except Exception as e:
        logger.error(f"Claude SDK error: {e}")
        return []

# API Routes
async def get_posts(request):
    """Fetch posts from Apify"""
    posts = await fetch_posts_from_apify()
    return web.json_response(posts)

async def filter_posts(request):
    """Filter posts using Claude AI"""
    try:
        data = await request.json()
        posts = data.get('posts', [])
        filter_prompt = data.get('filterPrompt', '')
        
        if not posts or not filter_prompt:
            return web.json_response({'error': 'Missing posts or filter prompt'}, status=400)
        
        logger.info(f"Filtering {len(posts)} posts with prompt: {filter_prompt[:100]}...")
        
        # Use Claude to filter posts
        results = await filter_posts_with_claude(posts, filter_prompt)
        
        logger.info(f"Claude returned {len(results)} filtered results")
        return web.json_response(results)
        
    except Exception as e:
        logger.error(f"Filter error: {e}")
        return web.json_response({'error': str(e)}, status=500)

# Create app and configure CORS
app = web.Application()
cors = aiohttp_cors.setup(app, defaults={
    "*": aiohttp_cors.ResourceOptions(
        allow_credentials=True,
        expose_headers="*",
        allow_headers="*",
        allow_methods="*"
    )
})

# Add routes
app.router.add_get('/api/posts', get_posts)
app.router.add_post('/api/filter', filter_posts)

# Configure CORS for all routes
for route in list(app.router.routes()):
    cors.add(route)

if __name__ == '__main__':
    print("🚀 Claude Code SDK Backend starting on http://localhost:8080")
    print("🤖 Using Claude AI for intelligent post filtering")
    print("📊 Ready to analyze X posts with natural language prompts")
    web.run_app(app, host='localhost', port=8080)