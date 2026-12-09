// =====================================================================
// BUILD INFO. Leave as is while developing.
// tools/build.sh overwrites this file in dist/ with:
//   buildVersion  added to every file URL so players never get a stale mix
//   audioFiles    the sounds that really exist in assets/audio/, so
//                 visitors never request sounds that aren't there
// null = development: try every sound, no version stamp.
// =====================================================================
window.KTConfig = window.KTConfig || {};
KTConfig.buildVersion = null;
KTConfig.audioFiles = null;
