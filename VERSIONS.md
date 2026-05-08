# 📦 EverBudget Versions

This document tracks all stable versions of the EverBudget application.

---

## 🌹 EverBudget 2.0 - STABLE (Current)
**Location:** `everbudget-v2.0-stable/`
**Version:** 2.0.0
**Date:** March 2026
**Status:** ✅ Production Ready

### Key Features
- 🗄️ **Local SQLite Database** - Zero sample data, truly your budget tracker
- 🎨 **Dark Romance Theme** - Deep red (#8B0000) on pure black (#0A0A0A)
- 🎭 **Emoji-Powered UI** - 15 animated category icons
- ✨ **Stunning SplashScreen** - Particle effects, glow animations
- 🛡️ **Error Shield** - 23+ bugs fixed, comprehensive error handling

### Architecture
- Expo SDK 54
- React Native 0.81
- Redux Toolkit + SQLite
- Repository Pattern
- Migration System

### Use This Version For
- ✅ Daily budget tracking
- ✅ Production deployment
- ✅ TestFlight distribution
- ✅ Full feature usage

---

## 🌱 EverBudget 1.1 - LEGACY
**Location:** `everbudget-v1.1-backup/`
**Version:** 1.1.0
**Date:** March 2026
**Status:** ⚠️ Deprecated

### Key Features
- Redux Persist storage
- Basic dark theme
- Transaction tracking
- Simple animations

### Use This Version For
- ⚠️ Reference only
- ⚠️ Rollback if 2.0 fails
- ❌ Not recommended for new installs

---

## 🔄 Version Comparison

| Feature | 1.1 (Legacy) | 2.0 (Stable) |
|---------|--------------|--------------|
| Database | Redux Persist | SQLite |
| Sample Data | Yes | No (Clean start) |
| Theme | Basic Dark | Dark Romance |
| Animations | Simple | Reanimated v4 |
| SplashScreen | Basic | Particle + Glow |
| Error Handling | Basic | Error Shield |
| Bug Count | 20+ known | 0 critical |

---

## 🚀 Quick Start

### Run Latest Stable (2.0)
```bash
cd everbudget-v2.0-stable
npm install
npx expo start
```

### Run Legacy (1.1)
```bash
cd everbudget-v1.1-backup
npm install
npx expo start
```

---

## 📋 Version History

| Version | Date | Major Changes |
|---------|------|---------------|
| 1.1 | Mar 2026 | Initial stable release |
| 2.0 | Mar 2026 | SQLite, Dark Romance, Error Shield |

---

## 🎯 Recommendation

**Use EverBudget 2.0 (everbudget-v2.0-stable/) for all new deployments.**

The legacy 1.1 version is kept only for reference and emergency rollback.

---

*Last Updated: March 2026*
