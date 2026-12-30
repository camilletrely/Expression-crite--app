import React, { useEffect, useState } from 'react';
import { GRAMMAR_MODULES } from './data/modules';
import { DiagnosticResult, ExerciseItem, NavSection, StudentProgressState } from './types';
import { DEFAULT_PROGRESS, loadProgress, saveProgress } from './utils/storage';
import { TopNav } from './components/TopNav';
import { HomeView } from './components/HomeView';
import { LessonsView } from './components/LessonsView';
import { ExercisesView, PracticeMode } from './components/ExercisesView';
import { FichesView } from './components/FichesView';
import { FeedbackView } from './components/FeedbackView';

export function App() {
  const [progress, setProgress] = useState<StudentProgressState>(() => loadProgress());
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [selectedModuleId, setSelectedModuleId] = useState<string>(GRAMMAR_MODULES[0].id);
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('module');

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeSection]);

  const handleNavigate = (section: NavSection) => {
    setActiveSection(section);
  };

  const handleOpenLesson = (moduleId: string) => {
    setSelectedModuleId(moduleId);
    setActiveSection('lessons');
  };

  const handleOpenExerciseModule = (moduleId: string) => {
    setSelectedModuleId(moduleId);
    setPracticeMode('module');
    setActiveSection('exercises');
  };

  const handleStartDiagnostic = () => {
    setPracticeMode('diagnostic');
    setActiveSection('exercises');
  };

  const handleOpenMistakeLab = () => {
    setPracticeMode('mistake-lab');
    setActiveSection('exercises');
  };

  const handleOpenMixedReview = () => {
    setPracticeMode('mixed');
    setActiveSection('exercises');
  };

  const handleOpenFiche = (moduleId: string) => {
    setSelectedModuleId(moduleId);
    setActiveSection('fiches');
  };

  const handleToggleFrenchTips = () => {
    setProgress((prev) => ({ ...prev, showFrenchTips: !prev.showFrenchTips }));
  };

  const handleUpdateProfile = (firstName: string, className: string) => {
    setProgress((prev) => ({
      ...prev,
      profile: { firstName, className },
    }));
  };

  const handleMarkLessonRead = (moduleId: string) => {
    setProgress((prev) => ({
      ...prev,
      readLessons: {
        ...prev.readLessons,
        [moduleId]: !prev.readLessons[moduleId],
      },
    }));
  };

  const handleUpdateNote = (moduleId: string, note: string) => {
    setProgress((prev) => ({
      ...prev,
      personalNotes: {
        ...prev.personalNotes,
        [moduleId]: note,
      },
    }));
  };

  const handleTogglePin = (moduleId: string) => {
    setProgress((prev) => {
      const exists = prev.pinnedFiches.includes(moduleId);
      return {
        ...prev,
        pinnedFiches: exists
          ? prev.pinnedFiches.filter((id) => id !== moduleId)
          : [...prev.pinnedFiches, moduleId],
      };
    });
  };

  const handleRecordAttempt = (exercise: ExerciseItem, correct: boolean) => {
    setProgress((prev) => {
      const nextStreak = correct ? prev.currentStreak + 1 : 0;
      const nextBestStreak = Math.max(prev.bestStreak, nextStreak);
      const nextMastered = {
        ...prev.masteredIds,
        [exercise.id]: correct ? true : prev.masteredIds[exercise.id] ?? false,
      };
      const nextMistakes = correct
        ? prev.mistakeLabIds.filter((id) => id !== exercise.id)
        : prev.mistakeLabIds.includes(exercise.id)
          ? prev.mistakeLabIds
          : [...prev.mistakeLabIds, exercise.id];

      return {
        ...prev,
        masteredIds: nextMastered,
        mistakeLabIds: nextMistakes,
        currentStreak: nextStreak,
        bestStreak: nextBestStreak,
        attempts: [
          ...prev.attempts.slice(-299),
          {
            exerciseId: exercise.id,
            moduleId: exercise.moduleId,
            correct,
            errorTag: exercise.errorTag,
            errorLabelEn: exercise.errorLabelEn,
            errorLabelFr: exercise.errorLabelFr,
            timestamp: Date.now(),
          },
        ],
      };
    });
  };

  const handleCompleteDiagnostic = (result: DiagnosticResult) => {
    setProgress((prev) => ({
      ...prev,
      diagnostic: result,
    }));
  };

  const handleResetProgress = () => {
    setProgress(DEFAULT_PROGRESS);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <TopNav
        activeSection={activeSection}
        onNavigate={handleNavigate}
        showFrenchTips={progress.showFrenchTips}
        onToggleFrenchTips={handleToggleFrenchTips}
        mistakeCount={progress.mistakeLabIds.length}
        streak={progress.currentStreak}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeSection === 'home' && (
          <HomeView
            progress={progress}
            onUpdateProfile={handleUpdateProfile}
            onOpenLesson={handleOpenLesson}
            onOpenExerciseModule={handleOpenExerciseModule}
            onStartDiagnostic={handleStartDiagnostic}
            onOpenMistakeLab={handleOpenMistakeLab}
            onOpenMixedReview={handleOpenMixedReview}
            onOpenFiche={handleOpenFiche}
            onOpenFeedback={() => handleNavigate('feedback')}
          />
        )}

        {activeSection === 'lessons' && (
          <LessonsView
            selectedModuleId={selectedModuleId}
            onSelectModule={setSelectedModuleId}
            showFrenchTips={progress.showFrenchTips}
            readLessons={progress.readLessons}
            onMarkLessonRead={handleMarkLessonRead}
            onOpenFiche={handleOpenFiche}
            onPracticeModule={handleOpenExerciseModule}
          />
        )}

        {activeSection === 'exercises' && (
          <ExercisesView
            mode={practiceMode}
            selectedModuleId={selectedModuleId}
            onChangeMode={setPracticeMode}
            onSelectModule={setSelectedModuleId}
            progress={progress}
            onRecordAttempt={handleRecordAttempt}
            onCompleteDiagnostic={handleCompleteDiagnostic}
            onUpdateNote={handleUpdateNote}
            onTogglePin={handleTogglePin}
            onOpenLesson={handleOpenLesson}
            onOpenFiche={handleOpenFiche}
            onOpenFeedback={() => handleNavigate('feedback')}
          />
        )}

        {activeSection === 'fiches' && (
          <FichesView
            selectedModuleId={selectedModuleId}
            onSelectModule={setSelectedModuleId}
            showFrenchTips={progress.showFrenchTips}
            personalNotes={progress.personalNotes}
            onUpdateNote={handleUpdateNote}
            pinnedFiches={progress.pinnedFiches}
            onTogglePin={handleTogglePin}
            onOpenLesson={handleOpenLesson}
            onPracticeModule={handleOpenExerciseModule}
          />
        )}

        {activeSection === 'feedback' && (
          <FeedbackView
            progress={progress}
            onUpdateProfile={handleUpdateProfile}
            onResetProgress={handleResetProgress}
            onOpenFiche={handleOpenFiche}
            onPracticeModule={handleOpenExerciseModule}
            onOpenMistakeLab={handleOpenMistakeLab}
          />
        )}
      </main>

      <footer className="border-t-2 border-[#1E1B4B] bg-[#FFF4CC]/70 py-5 mt-10 no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-semibold text-[#1E1B4B]/80">
          <div className="flex items-center gap-1.5">
            <strong className="font-display font-extrabold text-[#1E1B4B]">Grammar Studio ✨</strong>
            <span>· High School English Expression Lab</span>
          </div>
          <div>
            Zero-login · Progress &amp; Fiches Bristol notes saved locally on your device
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
