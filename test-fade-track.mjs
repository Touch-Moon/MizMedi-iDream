#!/usr/bin/env node

/**
 * Fade Triple Track 전환 동작 테스트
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
    const wrapper = document.getElementById('section-fade-track');
    
    // Get active layer
    const layers = Array.from(document.querySelectorAll('[class*="fadeTrack__layer"]'));
    const activeLayer = layers.find(layer => 
      layer.classList.toString().includes('fadeTrack__layer--active')
    );
    const activeFadeIndex = activeLayer ? layers.indexOf(activeLayer) : -1;
    
    // Get opacity of each layer
    const layerOpacities = layers.map(layer => 
      parseFloat(window.getComputedStyle(layer).opacity)
    );
    
    const wrapperActive = wrapper 
      ? (wrapper.getBoundingClientRect().top <= window.innerHeight * 0.5 
         && wrapper.getBoundingClientRect().bottom >= window.innerHeight * 0.5)
      : false;
    
    // Determine current section based on active layer
    const sectionNames = ['performance', 'areas', 'strength'];
    const currentSection = wrapperActive && activeFadeIndex >= 0 
      ? sectionNames[activeFadeIndex] 
      : 'unknown';
    
    // Check vertical sections
    const verticalSections = [
      { id: 'staff', element: document.getElementById('section-staff') },
      { id: 'lab', element: document.getElementById('section-lab') },
    ].filter(s => s.element);
    
    const viewportCenterY = window.scrollY + window.innerHeight * 0.5;
    
    for (const { id, element } of verticalSections) {
      const rect = element.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const bottom = top + rect.height;
      
      if (viewportCenterY >= top && viewportCenterY <= bottom) {
        return {
          vertical: window.scrollY,
          wrapperActive,
          fadeIndex: activeFadeIndex,
          layerOpacities,
          currentSection: id,
        };
      }
    }
    
    return {
      vertical: window.scrollY,
      wrapperActive,
      fadeIndex: activeFadeIndex,
      layerOpacities,
      currentSection,
    };
  });
}

async function wheelScroll(page, deltaY, waitTime = 600) {
  await page.mouse.wheel(0, deltaY);
  await setTimeout(waitTime);
}

async function main() {
  console.log('🚀 Fade Triple Track 전환 테스트 시작\n');

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();
  
  await page.goto(URL, { waitUntil: 'networkidle' });
  await setTimeout(2000);

  console.log('✅ 페이지 로드 완료\n');
  console.log('═══════════════════════════════════════════════════════\n');

  // Test 1: Staff -> Fade Track (Performance)
  console.log('📋 Test 1: Staff → Fade 트랙 진입 (Performance)');
  console.log('─────────────────────────────────────────────────────');
  
  await page.evaluate(() => {
    document.getElementById('section-staff')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  await setTimeout(1500);
  
  let state = await getAppState(page);
  console.log(`\n📍 Staff 섹션`);
  console.log(`   Current: ${state.currentSection} ${state.currentSection === 'staff' ? '✅' : '❌'}`);
  console.log(`   Vertical: ${state.vertical}, Wrapper Active: ${state.wrapperActive}`);
  await takeScreenshot(page, 'fade-01-staff');

  console.log(`\n⬇️  아래로 스크롤...`);
  await wheelScroll(page, 100, 800);
  
  state = await getAppState(page);
  console.log(`📍 Fade 트랙 진입 (Performance)`);
  console.log(`   Current: ${state.currentSection} ${state.currentSection === 'performance' ? '✅' : '❌'}`);
  console.log(`   Vertical: ${state.vertical}, Wrapper Active: ${state.wrapperActive}`);
  console.log(`   Fade Index: ${state.fadeIndex} (Expected: 0) ${state.fadeIndex === 0 ? '✅' : '❌'}`);
  console.log(`   Layer Opacities: [${state.layerOpacities.map(o => o.toFixed(1)).join(', ')}]`);
  
  if (state.fadeIndex !== 0) {
    console.log(`   ⚠️  WARNING: Fade index should be 0 (Performance)`);
  }
  if (!state.wrapperActive) {
    console.log(`   ⚠️  WARNING: Fade wrapper is not active!`);
  }
  await takeScreenshot(page, 'fade-02-performance');

  // Test 2: Fade transitions (Performance -> Areas -> Strength)
  console.log('\n\n═══════════════════════════════════════════════════════\n');
  console.log('📋 Test 2: Fade 전환 (Performance → Areas → Strength)');
  console.log('─────────────────────────────────────────────────────');
  
  const verticalBefore = state.vertical;
  
  console.log(`\n⬇️  아래로 스크롤 (Fade 전환)...`);
  await wheelScroll(page, 100, 600);
  
  state = await getAppState(page);
  console.log(`📍 Areas of Expertise`);
  console.log(`   Current: ${state.currentSection} ${state.currentSection === 'areas' ? '✅' : '❌'}`);
  console.log(`   Vertical: ${state.vertical} (Changed: ${state.vertical !== verticalBefore ? '❌ 세로 이동 발생!' : '✅ 고정'})`);
  console.log(`   Fade Index: ${state.fadeIndex} (Expected: 1) ${state.fadeIndex === 1 ? '✅' : '❌'}`);
  console.log(`   Layer Opacities: [${state.layerOpacities.map(o => o.toFixed(1)).join(', ')}]`);
  
  if (state.vertical !== verticalBefore) {
    console.log(`   ⚠️  WARNING: Vertical scroll occurred during fade transition!`);
  }
  await takeScreenshot(page, 'fade-03-areas');

  console.log(`\n⬇️  아래로 스크롤 (Fade 전환)...`);
  await wheelScroll(page, 100, 600);
  
  state = await getAppState(page);
  console.log(`📍 Strength`);
  console.log(`   Current: ${state.currentSection} ${state.currentSection === 'strength' ? '✅' : '❌'}`);
  console.log(`   Vertical: ${state.vertical} (Changed: ${state.vertical !== verticalBefore ? '❌ 세로 이동 발생!' : '✅ 고정'})`);
  console.log(`   Fade Index: ${state.fadeIndex} (Expected: 2) ${state.fadeIndex === 2 ? '✅' : '❌'}`);
  console.log(`   Layer Opacities: [${state.layerOpacities.map(o => o.toFixed(1)).join(', ')}]`);
  
  if (state.vertical !== verticalBefore) {
    console.log(`   ⚠️  WARNING: Vertical scroll occurred during fade transition!`);
  }
  await takeScreenshot(page, 'fade-04-strength');

  // Test 3: Strength -> Lab (vertical scroll restoration)
  console.log('\n\n═══════════════════════════════════════════════════════\n');
  console.log('📋 Test 3: Strength → Lab (세로 스크롤 복귀)');
  console.log('─────────────────────────────────────────────────────');
  
  const verticalBeforeLab = state.vertical;
  
  console.log(`\n⬇️  아래로 스크롤...`);
  await wheelScroll(page, 100, 800);
  
  state = await getAppState(page);
  console.log(`📍 Lab 섹션`);
  console.log(`   Current: ${state.currentSection} ${state.currentSection === 'lab' ? '✅' : '❌'}`);
  console.log(`   Vertical: ${state.vertical} (Increased: ${state.vertical > verticalBeforeLab ? '✅' : '❌'})`);
  console.log(`   Wrapper Active: ${state.wrapperActive} (Should be false: ${!state.wrapperActive ? '✅' : '❌'})`);
  
  if (state.vertical <= verticalBeforeLab) {
    console.log(`   ⚠️  WARNING: Vertical scroll did not increase!`);
  }
  if (state.wrapperActive) {
    console.log(`   ⚠️  WARNING: Still inside fade wrapper!`);
  }
  await takeScreenshot(page, 'fade-05-lab');

  // Test 4: Reverse - Lab -> Strength -> Areas -> Performance -> Staff
  console.log('\n\n═══════════════════════════════════════════════════════\n');
  console.log('📋 Test 4: 역방향 (Lab → Strength → Areas → Performance → Staff)');
  console.log('─────────────────────────────────────────────────────');
  
  console.log(`\n⬆️  위로 스크롤...`);
  await wheelScroll(page, -100, 800);
  
  state = await getAppState(page);
  console.log(`📍 Strength (Fade 트랙 재진입)`);
  console.log(`   Current: ${state.currentSection} ${state.currentSection === 'strength' ? '✅' : '❌'}`);
  console.log(`   Fade Index: ${state.fadeIndex} (Expected: 2) ${state.fadeIndex === 2 ? '✅' : '❌'}`);
  console.log(`   Wrapper Active: ${state.wrapperActive} (Should be true: ${state.wrapperActive ? '✅' : '❌'})`);
  await takeScreenshot(page, 'fade-06-back-strength');

  const verticalAtFade = state.vertical;
  
  console.log(`\n⬆️  위로 스크롤 (Fade 전환)...`);
  await wheelScroll(page, -100, 600);
  
  state = await getAppState(page);
  console.log(`📍 Areas (Fade 전환)`);
  console.log(`   Current: ${state.currentSection} ${state.currentSection === 'areas' ? '✅' : '❌'}`);
  console.log(`   Vertical: ${state.vertical} (Changed: ${state.vertical !== verticalAtFade ? '❌ 세로 이동 발생!' : '✅ 고정'})`);
  console.log(`   Fade Index: ${state.fadeIndex} (Expected: 1) ${state.fadeIndex === 1 ? '✅' : '❌'}`);
  await takeScreenshot(page, 'fade-07-back-areas');

  console.log(`\n⬆️  위로 스크롤 (Fade 전환)...`);
  await wheelScroll(page, -100, 600);
  
  state = await getAppState(page);
  console.log(`📍 Performance (Fade 전환)`);
  console.log(`   Current: ${state.currentSection} ${state.currentSection === 'performance' ? '✅' : '❌'}`);
  console.log(`   Vertical: ${state.vertical} (Changed: ${state.vertical !== verticalAtFade ? '❌ 세로 이동 발생!' : '✅ 고정'})`);
  console.log(`   Fade Index: ${state.fadeIndex} (Expected: 0) ${state.fadeIndex === 0 ? '✅' : '❌'}`);
  await takeScreenshot(page, 'fade-08-back-performance');

  console.log(`\n⬆️  위로 스크롤...`);
  await wheelScroll(page, -100, 800);
  
  state = await getAppState(page);
  console.log(`📍 Staff 섹션 (Fade 트랙 벗어남)`);
  console.log(`   Current: ${state.currentSection} ${state.currentSection === 'staff' ? '✅' : '❌'}`);
  console.log(`   Wrapper Active: ${state.wrapperActive} (Should be false: ${!state.wrapperActive ? '✅' : '❌'})`);
  await takeScreenshot(page, 'fade-09-back-staff');

  // Test 5: GNB navigation to Areas
  console.log('\n\n═══════════════════════════════════════════════════════\n');
  console.log('📋 Test 5: GNB "진료분야" 클릭 → Areas 네비게이션');
  console.log('─────────────────────────────────────────────────────');
  
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await setTimeout(1000);
  
  console.log(`\n🖱️  "진료분야" 클릭...`);
  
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
    console.log('❌ FAIL: "진료분야" 버튼을 찾을 수 없습니다');
  } else {
    await setTimeout(2000);
    
    state = await getAppState(page);
    console.log(`📍 네비게이션 후`);
    console.log(`   Current: ${state.currentSection} ${state.currentSection === 'areas' ? '✅' : '❌'}`);
    console.log(`   Fade Index: ${state.fadeIndex} (Expected: 1) ${state.fadeIndex === 1 ? '✅' : '❌'}`);
    console.log(`   Wrapper Active: ${state.wrapperActive} (Should be true: ${state.wrapperActive ? '✅' : '❌'})`);
    console.log(`   Layer Opacities: [${state.layerOpacities.map(o => o.toFixed(1)).join(', ')}]`);
    
    if (state.fadeIndex !== 1) {
      console.log(`   ⚠️  WARNING: Areas 화면이 표시되지 않음!`);
    }
    await takeScreenshot(page, 'fade-10-gnb-areas');
  }

  console.log('\n\n═══════════════════════════════════════════════════════');
  console.log('✨ 테스트 완료!');
  console.log('스크린샷: ./screenshots/ 디렉토리 확인');
  
  await setTimeout(2000);
  await browser.close();
}

main().catch(console.error);
