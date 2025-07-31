require('dotenv').config({ path: '.env.local' });

async function testTwitterAPI() {
  console.log('🔍 Testing Twitter API connection...');
  console.log('API Key:', process.env.TWITTER_API_KEY ? '✅ Found' : '❌ Missing');
  console.log('API Secret:', process.env.TWITTER_API_SECRET ? '✅ Found' : '❌ Missing');
  console.log('Access Token:', process.env.TWITTER_ACCESS_TOKEN ? '✅ Found' : '❌ Missing');
  console.log('Access Secret:', process.env.TWITTER_ACCESS_SECRET ? '✅ Found' : '❌ Missing');

  try {
    console.log('📦 Importing Twitter API...');
    const { TwitterApi } = require('twitter-api-v2');
    
    console.log('🔧 Creating client...');
    const client = new TwitterApi({
      appKey: process.env.TWITTER_API_KEY,
      appSecret: process.env.TWITTER_API_SECRET,
      accessToken: process.env.TWITTER_ACCESS_TOKEN,
      accessSecret: process.env.TWITTER_ACCESS_SECRET,
    });

    console.log('🧪 Testing connection with @twitter...');
    const testUser = await client.v2.userByUsername('twitter');
    console.log('✅ Connection successful!');
    console.log('Test user:', testUser.data?.name);

    console.log('👤 Looking up @watcherguru...');
    const user = await client.v2.userByUsername('watcherguru');
    if (user.data) {
      console.log('✅ Found @watcherguru:', user.data.name, '(ID:', user.data.id, ')');
      
      console.log('📝 Fetching tweets...');
      const tweets = await client.v2.userTimeline(user.data.id, {
        'tweet.fields': ['created_at', 'public_metrics'],
        max_results: 5,
      });
      
      console.log('✅ Successfully fetched', tweets.data?.length || 0, 'tweets');
      if (tweets.data && tweets.data.length > 0) {
        console.log('First tweet:', tweets.data[0].text.substring(0, 100) + '...');
      }
    } else {
      console.log('❌ @watcherguru not found');
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Error details:', {
      code: error.code,
      status: error.status,
      data: error.data
    });
  }
}

testTwitterAPI(); 