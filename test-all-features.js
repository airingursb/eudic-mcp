#!/usr/bin/env node

/**
 * Comprehensive test for all Eudic MCP Server features
 */

import { EudicClient } from './dist/client.js';
import { getConfig } from './dist/config.js';

async function testAllFeatures() {
  console.log('🧪 Testing All Eudic Client Features...\n');

  try {
    // Set your auth token here
    if (!process.env.EUDIC_AUTH_TOKEN) {
      console.error('❌ Please set EUDIC_AUTH_TOKEN environment variable');
      console.log('Example: export EUDIC_AUTH_TOKEN="NIS your_token_here"');
      process.exit(1);
    }

    const config = getConfig();
    const client = new EudicClient(config);
    console.log('✅ Client initialized\n');

    // Test 1: Get Categories
    console.log('1️⃣ Testing get_categories...');
    const categories = await client.getCategories('en');
    console.log(`✅ Found ${categories.length} categories:`);
    categories.forEach(cat => console.log(`   - ${cat.name} (ID: ${cat.id})`));

    // Test 2: Create Category
    console.log('\n2️⃣ Testing create_category...');
    const newCategory = await client.createCategory({
      language: 'en',
      name: 'Test Category ' + Date.now()
    });
    console.log(`✅ Created category: ${newCategory.name} (ID: ${newCategory.id})`);

    // Test 3: Update Category
    console.log('\n3️⃣ Testing update_category...');
    const updateMsg = await client.updateCategory({
      id: newCategory.id,
      language: 'en',
      name: 'Updated Test Category'
    });
    console.log(`✅ ${updateMsg}`);

    // Test 4: Save Single Word
    console.log('\n4️⃣ Testing save_word...');
    const saveResult = await client.saveWord({
      word: 'algorithm',
      language: 'en',
      star: 5,
      context_line: 'The algorithm is very efficient.',
      category_ids: [0]
    });
    console.log('✅ Word saved:', saveResult);

    // Test 5: Add Words Batch
    console.log('\n5️⃣ Testing add_words_batch...');
    const addMsg = await client.addWords({
      language: 'en',
      category_id: '0',
      words: ['programming', 'database', 'typescript']
    });
    console.log(`✅ ${addMsg}`);

    // Test 6: Get Word Details
    console.log('\n6️⃣ Testing get_word...');
    const wordDetails = await client.getWord('en', 'algorithm');
    console.log('✅ Word details:');
    console.log(`   Word: ${wordDetails.word}`);
    console.log(`   Star: ${wordDetails.star}`);
    console.log(`   Context: ${wordDetails.context_line || 'N/A'}`);

    // Test 7: Get Words List
    console.log('\n7️⃣ Testing get_words_list...');
    const wordsList = await client.getWordsList('en', 0, 1, 10);
    console.log(`✅ Retrieved ${wordsList.length} words:`);
    console.log(`   ${wordsList.slice(0, 5).join(', ')}...`);

    // Test 8: Delete Words Batch
    console.log('\n8️⃣ Testing delete_words_batch...');
    const deleteMsg = await client.deleteWords({
      language: 'en',
      category_id: '0',
      words: ['programming', 'database', 'typescript']
    });
    console.log(`✅ ${deleteMsg}`);

    // Test 9: Delete Category
    console.log('\n9️⃣ Testing delete_category...');
    const deleteCatMsg = await client.deleteCategory({
      id: newCategory.id,
      language: 'en',
      name: 'Updated Test Category'
    });
    console.log(`✅ ${deleteCatMsg}`);

    console.log('\n🎉 All tests passed successfully!');

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
}

testAllFeatures();
