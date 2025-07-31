// Twitter API client - will be undefined if credentials are not set
let twitterClient: any = undefined;

// Initialize Twitter client if credentials are available
async function initializeTwitterClient() {
  if (twitterClient) return twitterClient;
  
  console.log('🔍 Checking Twitter API credentials...');
  console.log('API Key exists:', !!process.env.TWITTER_API_KEY);
  console.log('API Secret exists:', !!process.env.TWITTER_API_SECRET);
  console.log('Access Token exists:', !!process.env.TWITTER_ACCESS_TOKEN);
  console.log('Access Secret exists:', !!process.env.TWITTER_ACCESS_SECRET);
  
  if (process.env.TWITTER_API_KEY && 
      process.env.TWITTER_API_SECRET && 
      process.env.TWITTER_ACCESS_TOKEN && 
      process.env.TWITTER_ACCESS_SECRET) {
    try {
      console.log('📦 Importing Twitter API package...');
      // Use dynamic import to avoid initialization issues
      const { TwitterApi } = await import('twitter-api-v2');
      console.log('✅ Twitter API package imported successfully');
      
      console.log('🔧 Creating Twitter API client...');
      twitterClient = new TwitterApi({
        appKey: process.env.TWITTER_API_KEY,
        appSecret: process.env.TWITTER_API_SECRET,
        accessToken: process.env.TWITTER_ACCESS_TOKEN,
        accessSecret: process.env.TWITTER_ACCESS_SECRET,
      });
      console.log('✅ Twitter API client initialized successfully with real credentials');
      
      // Test the connection
      console.log('🧪 Testing Twitter API connection...');
      try {
        const testUser = await twitterClient.v2.userByUsername('twitter');
        console.log('✅ Twitter API connection test successful');
      } catch (testError) {
        console.error('❌ Twitter API connection test failed:', testError);
        twitterClient = undefined;
      }
    } catch (error) {
      console.error('❌ Failed to initialize Twitter API client:', error);
      twitterClient = undefined;
    }
  } else {
    console.log('⚠️ Twitter API credentials not found');
  }
  
  return twitterClient;
}

export async function getTweets(username: string, maxResults: number = 3) {
  try {
    console.log(`🔍 Fetching tweets for @${username}...`);
    
    // Try to initialize Twitter client
    const client = await initializeTwitterClient();
    
    // If Twitter client is available, use real API
    if (client) {
      console.log(`🌐 Using real Twitter API for @${username}`);
      
      try {
        // Get user by username
        console.log(`👤 Looking up user @${username}...`);
        const user = await client.v2.userByUsername(username);
        if (!user.data) {
          throw new Error(`User @${username} not found`);
        }
        console.log(`✅ Found user: ${user.data.name} (ID: ${user.data.id})`);

        // Get user's tweets
        console.log(`📝 Fetching ${maxResults} tweets...`);
        const tweets = await client.v2.userTimeline(user.data.id, {
          'tweet.fields': ['created_at', 'public_metrics'],
          max_results: 5,
        });
        
        console.log(`✅ Successfully fetched ${tweets.data?.length || 0} real tweets`);
        return tweets;
      } catch (apiError: any) {
        console.error('❌ Twitter API error:', apiError);
        console.error('Error details:', {
          message: apiError.message,
          code: apiError.code,
          status: apiError.status
        });
        throw apiError;
      }
    } else {
      console.log(`📋 Twitter API credentials not found, using mock data for @${username}`);
      
      // Return realistic mock data for @watcherguru
      return {
        data: [
          {
            id: '1',
            text: '🚨 BREAKING: Bitcoin breaks above $60,000 as institutional adoption continues to surge! Major banks are now offering crypto services to their clients. The bull run is just getting started! 📈 #Bitcoin #Crypto #BTC',
            author_id: 'watcherguru',
            created_at: new Date().toISOString(),
            public_metrics: {
              retweet_count: 1890,
              reply_count: 245,
              like_count: 5670,
              quote_count: 156,
            },
          },
          {
            id: '2',
            text: '🔥 Ethereum 2.0 upgrade is live! Staking rewards are now available for all ETH holders. The network is becoming more efficient and environmentally friendly. This is a game-changer for the entire crypto ecosystem! #Ethereum #ETH #Crypto',
            author_id: 'watcherguru',
            created_at: new Date(Date.now() - 3600000).toISOString(),
            public_metrics: {
              retweet_count: 1245,
              reply_count: 189,
              like_count: 3890,
              quote_count: 98,
            },
          },
          {
            id: '3',
            text: '⚠️ Market Update: Crypto markets showing mixed signals today. While Bitcoin remains strong, some altcoins are experiencing corrections. Remember to always do your own research and never invest more than you can afford to lose. #Crypto #Trading #DYOR',
            author_id: 'watcherguru',
            created_at: new Date(Date.now() - 7200000).toISOString(),
            public_metrics: {
              retweet_count: 890,
              reply_count: 156,
              like_count: 2340,
              quote_count: 67,
            },
          },
        ],
        includes: {
          users: [
            {
              id: 'watcherguru',
              name: 'Watcher Guru',
              username: 'watcherguru',
              profile_image_url: 'https://pbs.twimg.com/profile_images/1234567890/watcherguru.jpg',
            },
          ],
        },
      };
    }
  } catch (error) {
    console.error('❌ Error fetching tweets:', error);
    throw error;
  }
}
