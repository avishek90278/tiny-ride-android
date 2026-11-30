import assert from 'node:assert/strict';
import test from 'node:test';
import { ANDROID_PROJECT_FILES } from './androidProjectFiles';
import {
  BANGLADESH_ADMOB_CHECKLIST,
  BANGLADESH_PUBLISH_TRACKS,
  BEGINNER_ROADMAP_STEPS,
} from './guideData';

test('every linkedFileId in roadmap and AdMob checklist matches a template file', () => {
  const validIds = new Set(ANDROID_PROJECT_FILES.map((f) => f.id));

  for (const step of BEGINNER_ROADMAP_STEPS) {
    if (step.linkedFileId) {
      assert.ok(
        validIds.has(step.linkedFileId),
        `Roadmap step ${step.id} links to missing file ${step.linkedFileId}`
      );
    }
  }

  for (const item of BANGLADESH_ADMOB_CHECKLIST) {
    if (item.linkedFileId) {
      assert.ok(
        validIds.has(item.linkedFileId),
        `AdMob item ${item.step} links to missing file ${item.linkedFileId}`
      );
    }
  }
});

test('Android kit ships Play Store AAB workflow, AdMob manager, app-ads.txt, and safe Test IDs', () => {
  const workflow = ANDROID_PROJECT_FILES.find((f) => f.id === 'github-workflow');
  const gradle = ANDROID_PROJECT_FILES.find((f) => f.id === 'app-gradle');
  const manifest = ANDROID_PROJECT_FILES.find((f) => f.id === 'manifest');
  const admob = ANDROID_PROJECT_FILES.find((f) => f.id === 'admob-manager');
  const appAds = ANDROID_PROJECT_FILES.find((f) => f.id === 'app-ads-txt');
  const privacy = ANDROID_PROJECT_FILES.find((f) => f.id === 'privacy-policy');

  assert.ok(workflow && workflow.content.includes('bundleRelease'));
  assert.ok(gradle && gradle.content.includes('targetSdk = 35'));
  assert.ok(gradle && gradle.content.includes('play-services-ads'));
  assert.ok(manifest && manifest.content.includes('ca-app-pub-3940256099942544~3347511713'));
  assert.ok(admob && admob.content.includes('ca-app-pub-3940256099942544/5224354917'));
  assert.ok(appAds && appAds.content.includes('google.com, pub-'));
  assert.ok(privacy && privacy.content.includes('Privacy Policy'));
  assert.equal(BANGLADESH_PUBLISH_TRACKS.length, 3);
});
