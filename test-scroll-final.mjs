#!/usr/bin/env node

/**
 * 개선된 테스트: 애플리케이션의 실제 상태를 확인
 */

import { chromium } from 'playwright';
import { setTimeout } from 'timers/promises';

const URL = 'http://localhost:3001/';
const SCREENSHOT_DIR = './screenshots';

async function takeScreenshot(page, name) {
  await page.screenshot({ 
    path: `${SCREENSHOT_DIR}/${name}.png`, 
    fullPage: false 
  });
  console.log(`📸 Screenshot: ${name}.png`);
}

async function getAppState(page) {
  return await page.evaluate(() => {
    const scroller = document.querySelector('[class*="horizontalTrack__scroller"]');
    const wrapper = document.getElementById('section-horizontal-track');
    
    // Try to get the active section from the SectionNav
    const activeDot = document.querySelector('[class*="sectionNav__dot"][class*="sectionNav__dot--active"]');
    const allDots = Array.from(document.querySelectorAll('[class*="sectionNav__dot"]'));
    const activeDotIndex = activeDot ? allDots.indexOf(activeDot) : -1;
    
    const horizontalIndex = scroller && scroller.clientWidth > 0 
      ? Math.round(scroller.scrollLeft / scroller.clientWidth)
      : 0;
    
    const wrapperActive = wrapper 
      ? (wrapper.getBoundingClientRect().top <= window.innerHeight * 0.5 
         && wrapper.getBoundingClientRect().bottom >= window.innerHeight * 0.5)
      : false;
    
    // Determine expected section based on scroll state
    let expectedSection = 'unknown';
    if (wrapperActive) {
      const sectionNames = ['performance', 'areas', 'strength'];
      expectedSection = sectionNames[horizontalIndex] || 'performance';
    } else {
      // Check vertical sections
      const sections = [
        { id: 'hero', element: document.getElementById('section-hero') },
        { id: 'vision', element: document.getElementById('section-vision-mission') },
        { id: 'process', element: document.getElementById('section-process') },
        { id: 'staff', element: document.getElementById('section-staff') },
        { id: 'lab', element: document.getElementById('section-lab') },
        { id: 'facilities', element: document.getElementById('section-facilities') },
        { id: 'review', element: document.getElementById('section-review') },
      ].filter(s => s.element);
      
      const viewportCenterY = window.scrollY + window.innerHeight * 0.5;
      
      for (const { id, element } of sections) {
        const rect = element.getBoundingClientRect();
        const top = rect.top + window.scrollY;
        const bottom = top + rect.height;
        
        if (viewportCenterY >= top && viewportCenterY <= bottom) {
          expectedSection = id;
          break;
        }
      }
    }
    
    return {
      vertical: window.scrollY,
      horizontal: scroller?.scrollLeft || 0,
      horizontalIndex,
      wrapperActive,
      expectedSection,
      activeDotIndex,
    };
  });
}

async function wheelScroll(page, deltaY) {
  await page.mouse.wheel(0, deltaY);
  await setTimeout(800);
}

async function main() {
  console.log('🚀 Starting improved scroll behavior test\n');

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();
  
  await page.goto(URL, { waitUntil: 'networkidle' });
  await setTimeout(2000);

  console.log('✅ Page loaded\n');
  console.log('═══════════════════════════════════════════════════════\n');

  // Test 1: Staff -> Performance -> Areas -> Strength
  console.log('📋 Test 1: Staff → Performance → Areas → Strength (가로 스크롤)');
  console.log('─────────────────────────────────────────────────────');
  
  await page.evaluate(() => {
    document.getElementById('section-staff')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  await setTimeout(1500);
  
  let state = await getAppState(page);
  console.log(`\n📍 Staff`);
  console.log(`   Expected: staff, Actual: ${state.expectedSection} ${state.expectedSection === 'staff' ? '✅' : '❌'}`);
  console.log(`   Vertical: ${state.vertical}, Horizontal: ${state.horizontal}, Nav Dot: ${state.activeDotIndex}`);
  await takeScreenshot(page, '01-staff');

  console.log(`\n⬇️  Scrolling down...`);
  await wheelScroll(page, 100);
  
  state = await getAppState(page);
  console.log(`📍 Performance`);
  console.log(`   Expected: performance, Actual: ${state.expectedSection} ${state.expectedSection === 'performance' ? '✅' : '❌'}`);
  console.log(`   Vertical: ${state.vertical}, Horizontal: ${state.horizontal}, Index: ${state.horizontalIndex}, Nav Dot: ${state.activeDotIndex}`);
  await takeScreenshot(page, '02-performance');

  console.log(`\n⬇️  Scrolling down (horizontal)...`);
  await wheelScroll(page, 100);
  
  state = await getAppState(page);
  console.log(`📍 Areas of Expertise`);
  console.log(`   Expected: areas, Actual: ${state.expectedSection} ${state.expectedSection === 'areas' ? '✅' : '❌'}`);
  console.log(`   Vertical: ${state.vertical}, Horizontal: ${state.horizontal}, Index: ${state.horizontalIndex}, Nav Dot: ${state.activeDotIndex}`);
  if (state.horizontal === 0) {
    console.log(`   ⚠️  WARNING: Horizontal scroll did not occur!`);
  }
  await takeScreenshot(page, '03-areas');

  console.log(`\n⬇️  Scrolling down (horizontal)...`);
  await wheelScroll(page, 100);
  
  state = await getAppState(page);
  console.log(`📍 Strength`);
  console.log(`   Expected: strength, Actual: ${state.expectedSection} ${state.expectedSection === 'strength' ? '✅' : '❌'}`);
  console.log(`   Vertical: ${state.vertical}, Horizontal: ${state.horizontal}, Index: ${state.horizontalIndex}, Nav Dot: ${state.activeDotIndex}`);
  await takeScreenshot(page, '04-strength');

  // Test 2: Strength -> Lab
  console.log('\n\n═══════════════════════════════════════════════════════\n');
  console.log('📋 Test 2: Strength → Lab (세로 스크롤 복귀)');
  console.log('─────────────────────────────────────────────────────');
  
  const verticalBefore = state.vertical;
  
  console.log(`\n⬇️  Scrolling down...`);
  await wheelScroll(page, 100);
  
  state = await getAppState(page);
  console.log(`📍 Lab`);
  console.log(`   Expected: lab, Actual: ${state.expectedSection} ${state.expectedSection === 'lab' ? '✅' : '❌'}`);
  console.log(`   Vertical: ${state.vertical} (increased: ${state.vertical > verticalBefore ? '✅' : '❌'})`);
  console.log(`   Horizontal: ${state.horizontal}, Nav Dot: ${state.activeDotIndex}`);
  await takeScreenshot(page, '05-lab');

  // Test 3: Reverse
  console.log('\n\n═══════════════════════════════════════════════════════\n');
  console.log('📋 Test 3: Lab → Strength → Areas → Performance → Staff (역방향)');
  console.log('─────────────────────────────────────────────────────');
  
  console.log(`\n⬆️  Scrolling up...`);
  await wheelScroll(page, -100);
  
  state = await getAppState(page);
  console.log(`📍 Strength`);
  console.log(`   Expected: strength, Actual: ${state.expectedSection} ${state.expectedSection === 'strength' ? '✅' : '❌'}`);
  console.log(`   Vertical: ${state.vertical}, Horizontal: ${state.horizontal}, Index: ${state.horizontalIndex}, Nav Dot: ${state.activeDotIndex}`);
  await takeScreenshot(page, '06-back-strength');

  console.log(`\n⬆️  Scrolling up (horizontal)...`);
  await wheelScroll(page, -100);
  
  state = await getAppState(page);
  console.log(`📍 Areas`);
  console.log(`   Expected: areas, Actual: ${state.expectedSection} ${state.expectedSection === 'areas' ? '✅' : '❌'}`);
  console.log(`   Vertical: ${state.vertical}, Horizontal: ${state.horizontal}, Index: ${state.horizontalIndex}, Nav Dot: ${state.activeDotIndex}`);
  await takeScreenshot(page, '07-back-areas');

  console.log(`\n⬆️  Scrolling up (horizontal)...`);
  await wheelScroll(page, -100);
  
  state = await getAppState(page);
  console.log(`📍 Performance`);
  console.log(`   Expected: performance, Actual: ${state.expectedSection} ${state.expectedSection === 'performance' ? '✅' : '❌'}`);
  console.log(`   Vertical: ${state.vertical}, Horizontal: ${state.horizontal}, Index: ${state.horizontalIndex}, Nav Dot: ${state.activeDotIndex}`);
  await takeScreenshot(page, '08-back-performance');

  console.log(`\n⬆️  Scrolling up...`);
  await wheelScroll(page, -100);
  
  state = await getAppState(page);
  console.log(`📍 Staff`);
  console.log(`   Expected: staff, Actual: ${state.expectedSection} ${state.expectedSection === 'staff' ? '✅' : '❌'}`);
  console.log(`   Vertical: ${state.vertical}, Horizontal: ${state.horizontal}, Nav Dot: ${state.activeDotIndex}`);
  await takeScreenshot(page, '09-back-staff');

  // Test 4: GNB navigation
  console.log('\n\n═══════════════════════════════════════════════════════\n');
  console.log('📋 Test 4: GNB "진료분야" 클릭 → Areas 네비게이션');
  console.log('─────────────────────────────────────────────────────');
  
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await setTimeout(1000);
  
  console.log(`\n🖱️  Clicking "진료분야"...`);
  
  const clicked = await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const button = buttons.find(b => b.textContent?.trim() === '진료분야');
    if (button) {
      button.click();
      return true;
    }
    return false;
  });

  if (!clicked) {
    console.log('❌ FAIL: Could not find "진료분야" button');
  } else {
    await setTimeout(2000);
    
    state = await getAppState(page);
    console.log(`📍 After navigation`);
    console.log(`   Expected: areas, Actual: ${state.expectedSection} ${state.expectedSection === 'areas' ? '✅' : '❌'}`);
    console.log(`   Vertical: ${state.vertical}, Horizontal: ${state.horizontal}, Index: ${state.horizontalIndex}, Nav Dot: ${state.activeDotIndex}`);
    
    if (state.expectedSection !== 'areas') {
      console.log(`   ⚠️  WARNING: Did not navigate to Areas section!`);
    }
    if (state.horizontal === 0) {
      console.log(`   ⚠️  WARNING: Horizontal scroll did not occur!`);
    }
    await takeScreenshot(page, '10-gnb-areas');
  }

  console.log('\n\n═══════════════════════════════════════════════════════');
  console.log('✨ Test completed!');
  console.log('Check the screenshots/ directory for visual verification.');
  
  await setTimeout(2000);
  await browser.close();
}

main().catch(console.error);
