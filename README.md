# 🌿 Premium Native Android Habit Tracker

A minimal, high-end Native Android application built to track daily habits and completion streaks. This application utilizes a clean, whitespace-heavy layout inspired by modern premium utility software design aesthetics.

## 🛠️ Architecture & Tech Stack

This project strictly adheres to Modern Android Development (MAD) ecosystem standards:
* **UI Framework:** Jetpack Compose (Material 3 Adaptive Design Systems)
* **Design Pattern:** MVVM (Model-View-ViewModel)
* **Architecture Design:** Structured Clean Architecture layers for scalability and decoupling
* **Database Persistency:** Room SQLite Local Database configuration for secure offline data management
* **Language Platform:** 100% Kotlin incorporating modern built-in compiler optimization plugin pipelines

## ✨ Core Features

* **Minimalist Dashboard Layout:** Displays your current daily tasks grouped cleanly by categories with check-state interactions.
* **Horizontal Calendar Ribbon Strip:** A modern, visual week-view tracking widget positioned prominently at the top of the interface.
* **Persistent Local Storage:** Implements local data entities, DAOs, and abstract data pipelines to track individual habit details securely.
* **Broad Device Compatibility:** Securely compiled and digitally signed targeting Android 8.0+ (API Level 26+).

## 📁 Project Directory Layout

```text
com.example.habit_tracker/
│
├── data/           # Persistent Room SQLite Database engine, models, and local DAOs
├── domain/         # Clean business logic boundaries and core entity data structures
└── presentation/   # Jetpack Compose UI layout views and systemic application styling
```

## 🚀 Installation & Build Requirements
* Android Studio (Koala / Ladybug or newer recommended)
* Gradle 9.7.0+
* Android SDK 34 (Compile target version)
