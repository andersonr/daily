import { useState, useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import "./App.css";

interface Task {
  id: string;
  name: string;
  pomodoros: number;
  isActive: boolean;
  timeSpent: number; // em segundos
  pausedTime: number; // tempo pausado no pomodoro atual em segundos
  lastPausedAt: number | null; // timestamp quando foi pausado
}

interface Settings {
  workTime: number; // em minutos
  shortBreak: number; // em minutos
  longBreak: number; // em minutos
  longBreakInterval: number; // a cada quantos pomodoros
  soundEnabled: boolean;
  notificationsEnabled: boolean;
}

// Função para formatar tempo em MM:SS
const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
};

// Função para formatar tempo total em horas e minutos
const formatTotalTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
};

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskName, setNewTaskName] = useState("");
  const [currentTime, setCurrentTime] = useState(25 * 60); // 25 minutos em segundos
  const [isRunning, setIsRunning] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [isBreak, setIsBreak] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [completedPomodoros, setCompletedPomodoros] = useState(0);
  const intervalRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [settings, setSettings] = useState<Settings>({
    workTime: 25,
    shortBreak: 5,
    longBreak: 15,
    longBreakInterval: 4,
    soundEnabled: true,
    notificationsEnabled: true,
  });

  // Carregar tarefas e configurações do localStorage
  useEffect(() => {
    const savedTasks = localStorage.getItem("pomodoro-tasks");
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }

    const savedSettings = localStorage.getItem("pomodoro-settings");
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }

    const savedPomodoros = localStorage.getItem("completed-pomodoros");
    if (savedPomodoros) {
      setCompletedPomodoros(parseInt(savedPomodoros));
    }

    // Solicitar permissão para notificações
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }

    // Criar elemento de áudio para notificações
    audioRef.current = new Audio();
    audioRef.current.src = "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT";
  }, []);

  // Salvar tarefas no localStorage
  useEffect(() => {
    localStorage.setItem("pomodoro-tasks", JSON.stringify(tasks));
  }, [tasks]);

  // Salvar configurações no localStorage
  useEffect(() => {
    localStorage.setItem("pomodoro-settings", JSON.stringify(settings));
  }, [settings]);

  // Salvar pomodoros completados
  useEffect(() => {
    localStorage.setItem("completed-pomodoros", completedPomodoros.toString());
  }, [completedPomodoros]);

  // Função para tocar som de notificação
  const playNotificationSound = () => {
    if (settings.soundEnabled && audioRef.current) {
      audioRef.current.play().catch(() => {
        // Ignorar erros de reprodução
      });
    }
  };

  // Função para mostrar notificação
  const showNotification = (title: string, body: string) => {
    if (settings.notificationsEnabled && "Notification" in window && Notification.permission === "granted") {
      new Notification(title, {
        body,
        icon: "/favicon.ico",
      });
    }
  };

  // Timer effect
  useEffect(() => {
    if (isRunning && currentTime > 0) {
      intervalRef.current = setInterval(() => {
        // Atualizar timeSpent em tempo real para tarefas ativas (apenas durante trabalho, não pausa)
        if (!isBreak && activeTaskId) {
          setTasks((prevTasks) =>
            prevTasks.map((task) =>
              task.id === activeTaskId
                ? { ...task, timeSpent: task.timeSpent + 1 }
                : task
            )
          );
        }
        
        setCurrentTime((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            
            // Timer terminou - tocar som e mostrar notificação
            playNotificationSound();
            
            if (!isBreak) {
              // Pomodoro de trabalho terminou
              const newCompletedPomodoros = completedPomodoros + 1;
              setCompletedPomodoros(newCompletedPomodoros);
              
              if (activeTaskId) {
                setTasks((prevTasks) =>
                  prevTasks.map((task) =>
                    task.id === activeTaskId
                      ? { 
                          ...task, 
                          pomodoros: task.pomodoros + 1, 
                          pausedTime: 0, // Reset tempo pausado após completar pomodoro
                          lastPausedAt: null
                        }
                      : task
                  )
                );
              }
              
              // Determinar tipo de pausa
              const isLongBreak = newCompletedPomodoros % settings.longBreakInterval === 0;
              const breakTime = isLongBreak ? settings.longBreak : settings.shortBreak;
              
              showNotification(
                "Pomodoro Concluído! 🍅",
                `Hora de fazer uma pausa de ${breakTime} minutos!`
              );
              
              setIsBreak(true);
              setCurrentTime(breakTime * 60);
            } else {
              // Pausa terminou
              showNotification(
                "Pausa Terminada! ⏰",
                "Hora de voltar ao trabalho!"
              );
              
              setIsBreak(false);
              setCurrentTime(settings.workTime * 60);
            }
            
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, currentTime, isBreak, activeTaskId, settings, completedPomodoros])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const addTask = () => {
    if (newTaskName.trim()) {
      const newTask: Task = {
        id: Date.now().toString(),
        name: newTaskName.trim(),
        pomodoros: 0,
        isActive: false,
        timeSpent: 0,
        pausedTime: 0,
        lastPausedAt: null,
      };
      setTasks([...tasks, newTask]);
      setNewTaskName("");
    }
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter((task) => task.id !== id));
    if (activeTaskId === id) {
      setActiveTaskId(null);
      setIsRunning(false);
    }
  };

  const startTask = (taskId: string) => {
    const currentTask = tasks.find(task => task.id === taskId);
    
    // Se havia uma tarefa ativa anteriormente, salvar o tempo pausado
    if (activeTaskId && activeTaskId !== taskId && isRunning) {
      setTasks((prevTasks) =>
        prevTasks.map((task) => {
          if (task.id === activeTaskId) {
            return {
              ...task,
              isActive: false,
              pausedTime: task.pausedTime + (settings.workTime * 60 - currentTime),
              lastPausedAt: Date.now(),
            };
          }
          return task;
        })
      );
    }

    // Ativar a nova tarefa
    setTasks((prevTasks) =>
      prevTasks.map((task) => ({
        ...task,
        isActive: task.id === taskId,
      }))
    );
    
    setActiveTaskId(taskId);
    setIsBreak(false);
    
    // Se a tarefa tem tempo pausado, continuar de onde parou
    if (currentTask && currentTask.pausedTime > 0) {
      setCurrentTime(settings.workTime * 60 - currentTask.pausedTime);
    } else {
      setCurrentTime(settings.workTime * 60);
    }
    
    setIsRunning(true);
  };

  const pauseTimer = () => {
    if (isRunning && activeTaskId && !isBreak) {
      // Salvar tempo pausado quando pausar
      setTasks((prevTasks) =>
        prevTasks.map((task) => {
          if (task.id === activeTaskId) {
            return {
              ...task,
              pausedTime: task.pausedTime + (settings.workTime * 60 - currentTime),
              lastPausedAt: Date.now(),
            };
          }
          return task;
        })
      );
    } else if (!isRunning && activeTaskId && !isBreak) {
      // Retomar do tempo pausado
      const currentTask = tasks.find(task => task.id === activeTaskId);
      if (currentTask && currentTask.pausedTime > 0) {
        setCurrentTime(settings.workTime * 60 - currentTask.pausedTime);
      }
    }
    setIsRunning(!isRunning);
  };

  const skipTimer = () => {
    setIsRunning(false);
    if (isBreak) {
      setIsBreak(false);
      setCurrentTime(settings.workTime * 60);
    } else {
      const newCompletedPomodoros = completedPomodoros + 1;
      setCompletedPomodoros(newCompletedPomodoros);
      
      if (activeTaskId) {
        setTasks((prevTasks) =>
          prevTasks.map((task) =>
            task.id === activeTaskId
              ? { ...task, pomodoros: task.pomodoros + 1 }
              : task
          )
        );
      }
      
      const isLongBreak = newCompletedPomodoros % settings.longBreakInterval === 0;
      const breakTime = isLongBreak ? settings.longBreak : settings.shortBreak;
      setIsBreak(true);
      setCurrentTime(breakTime * 60);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div className="window-controls">
          <button onClick={() => invoke("hide_window")} className="control-btn">−</button>
          <button onClick={() => invoke("toggle_window")} className="control-btn">□</button>
          <button onClick={() => invoke("close_window")} className="control-btn close">×</button>
        </div>
        <h1>🍅 Pomodoro Timer</h1>
        <div className="header-stats">
          <span className="stat">Pomodoros: {completedPomodoros}</span>
          <button onClick={() => setShowSettings(!showSettings)} className="settings-btn">
            ⚙️
          </button>
        </div>
      </header>

      {showSettings && (
        <div className="settings-panel">
          <h3>Configurações</h3>
          <div className="settings-grid">
            <div className="setting-item">
              <label>Tempo de Trabalho (min):</label>
              <input
                type="number"
                min="1"
                max="60"
                value={settings.workTime}
                onChange={(e) => setSettings({...settings, workTime: parseInt(e.target.value) || 25})}
              />
            </div>
            <div className="setting-item">
              <label>Pausa Curta (min):</label>
              <input
                type="number"
                min="1"
                max="30"
                value={settings.shortBreak}
                onChange={(e) => setSettings({...settings, shortBreak: parseInt(e.target.value) || 5})}
              />
            </div>
            <div className="setting-item">
              <label>Pausa Longa (min):</label>
              <input
                type="number"
                min="1"
                max="60"
                value={settings.longBreak}
                onChange={(e) => setSettings({...settings, longBreak: parseInt(e.target.value) || 15})}
              />
            </div>
            <div className="setting-item">
              <label>Intervalo Pausa Longa:</label>
              <input
                type="number"
                min="2"
                max="10"
                value={settings.longBreakInterval}
                onChange={(e) => setSettings({...settings, longBreakInterval: parseInt(e.target.value) || 4})}
              />
            </div>
            <div className="setting-item">
              <label>
                <input
                  type="checkbox"
                  checked={settings.soundEnabled}
                  onChange={(e) => setSettings({...settings, soundEnabled: e.target.checked})}
                />
                Sons de Notificação
              </label>
            </div>
            <div className="setting-item">
              <label>
                <input
                  type="checkbox"
                  checked={settings.notificationsEnabled}
                  onChange={(e) => setSettings({...settings, notificationsEnabled: e.target.checked})}
                />
                Notificações do Sistema
              </label>
            </div>
          </div>
        </div>
      )}

      <div className="timer-section">
        <div className="timer-display">
          {isBreak && (
            <div className="timer-mode">
              🧘 Pausa{completedPomodoros % settings.longBreakInterval === 0 && " Longa"}
            </div>
          )}

          <div className="timer-row">
            <div className="timer-time">{formatTime(currentTime)}</div>
            <div className="timer-controls">
              <button 
                onClick={pauseTimer} 
                className="timer-btn primary"
                title={isRunning ? "Pausar" : "Iniciar"}
              >
                {isRunning ? "⏸️" : "▶️"}
              </button>

              <button 
                onClick={skipTimer} 
                className="timer-btn"
                title="Pular"
              >
                ⏭️
              </button>
            </div>
          </div>
          <div className="timer-progress">
            <div 
              className="progress-bar" 
              style={{ 
                width: `${(() => {
                  const totalTime = isBreak 
                    ? (completedPomodoros % settings.longBreakInterval === 0 ? settings.longBreak : settings.shortBreak) * 60
                    : settings.workTime * 60;
                  return ((totalTime - currentTime) / totalTime) * 100;
                })()}%` 
              }}
            ></div>
          </div>
        </div>
      </div>

      <div className="tasks-section">
        <div className="add-task">
          <input
            type="text"
            value={newTaskName}
            onChange={(e) => setNewTaskName(e.target.value)}
            placeholder="Nova tarefa..."
            onKeyPress={(e) => e.key === "Enter" && addTask()}
          />
          <button onClick={addTask} className="add-btn">
            +
          </button>
        </div>

        <div className="tasks-list">
          <h3>Tarefas</h3>
          {tasks.length === 0 ? (
            <div className="empty-state">
              💡 Adicione uma tarefa acima para começar
            </div>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                className={`task-item ${activeTaskId === task.id ? "active" : ""}`}
              >
                <div className="task-info">
                  <div className="task-name">{task.name}</div>
                  <div className="task-stats">
                    <span className="task-pomodoros">
                      🍅 {task.pomodoros} pomodoro{task.pomodoros !== 1 ? "s" : ""}
                    </span>
                    <span className="task-time">
                      ⏱️ {formatTotalTime(task.timeSpent)}
                    </span>
                  </div>
                </div>
                <div className="task-controls">
                  <button
                    className="task-btn play"
                    onClick={() => startTask(task.id)}
                    disabled={isRunning && activeTaskId === task.id}
                  >
                    ▶️
                  </button>
                  <button
                    className="task-btn pause"
                    onClick={pauseTimer}
                    disabled={!(activeTaskId === task.id && isRunning)}
                    title={activeTaskId === task.id && isRunning ? "Pausar tarefa" : "Tarefa não está sendo cronometrada"}
                  >
                    ⏸️
                  </button>
                  <button
                    className="task-btn archive"
                    onClick={() => deleteTask(task.id)}
                    title="Arquivar tarefa"
                  >
                    ✅
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
