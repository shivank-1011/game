import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Dimensions, Animated } from 'react-native';
import { Accelerometer } from 'expo-sensors';

const { width, height } = Dimensions.get('window');
const basketWidth = 80;
const basketHeight = 60;
const itemSize = 50;

export default function App() {
  const [basketX, setBasketX] = useState(width / 2 - basketWidth / 2);
  const [items, setItems] = useState([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const nextId = useRef(0);

  useEffect(() => {
    Accelerometer.setUpdateInterval(16);
    const sub = Accelerometer.addListener(data => {
      if (gameOver) return;
      const tilt = data.x;
      const newX = basketX - tilt * 25;
      const safeX = Math.max(0, Math.min(width - basketWidth, newX));
      setBasketX(safeX);
    });
    return () => sub && sub.remove();
  }, [basketX, gameOver]);

  useEffect(() => {
    if (gameOver) return;
    const spawn = setInterval(() => {
      const bomb = Math.random() < 0.3;
      const item = {
        id: nextId.current++,
        x: Math.random() * (width - itemSize),
        y: -itemSize,
        bomb,
        emoji: bomb ? '💣' : ['🍎', '🍌', '🍇', '🍊', '🍓'][Math.floor(Math.random() * 5)]
      };
      setItems(prev => [...prev, item]);
    }, 1000);
    return () => clearInterval(spawn);
  }, [gameOver]);

  useEffect(() => {
    if (gameOver) return;
    const loop = setInterval(() => {
      setItems(prev => {
        const moved = prev.map(item => ({
          ...item,
          y: item.y + 5
        }));
        const top = height - 150;
        const bottom = top + basketHeight;
        moved.forEach(item => {
          if (
            item.y + itemSize >= top &&
            item.y <= bottom &&
            item.x + itemSize >= basketX &&
            item.x <= basketX + basketWidth &&
            !item.caught
          ) {
            item.caught = true;
            if (item.bomb) {
              setGameOver(true);
            } else {
              setScore(s => s + 1);
            }
          }
        });
        return moved.filter(item => item.y < height && !item.caught);
      });
    }, 16);
    return () => clearInterval(loop);
  }, [basketX, gameOver]);

  const restart = () => {
    setGameOver(false);
    setScore(0);
    setItems([]);
    setBasketX(width / 2 - basketWidth / 2);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.score}>Score: {score}</Text>
      {items.map(item => (
        <View key={item.id} style={[styles.itemContainer, { left: item.x, top: item.y }]}>
          <Text style={styles.item}>{item.emoji}</Text>
        </View>
      ))}
      <View style={[styles.basket, { left: basketX }]}>
        <View style={styles.basketContainer}>
          <Text style={styles.basketEmoji}>🧺</Text>
        </View>
      </View>
      {gameOver && (
        <View style={styles.gameOver}>
          <Text style={styles.gameOverText}>Game Over</Text>
          <Text style={styles.finalScore}>Final Score: {score}</Text>
          <Text style={styles.restart} onPress={restart}>Tap to Restart</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#87CEEB',
  },
  score: {
    position: 'absolute',
    top: 60,
    left: 20,
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 3,
    zIndex: 100,
  },
  itemContainer: {
    position: 'absolute',
    width: itemSize + 10,
    height: itemSize + 10,
    justifyContent: 'flex-start',
    alignItems: 'center',
    overflow: 'visible',
  },
  item: {
    fontSize: 45,
    includeFontPadding: false,
    textAlignVertical: 'top',
  },
  basket: {
    position: 'absolute',
    bottom: 100,
    width: basketWidth,
    height: basketHeight,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  basketContainer: {
    width: basketWidth + 20,
    height: basketHeight + 20,
    justifyContent: 'flex-start',
    alignItems: 'center',
    overflow: 'visible',
  },
  basketEmoji: {
    fontSize: 65,
    includeFontPadding: false,
    textAlignVertical: 'top',
  },
  gameOver: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gameOverText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#ff0000ff',
    marginBottom: 20,
  },
  finalScore: {
    fontSize: 32,
    color: '#fff',
    marginBottom: 40,
  },
  restart: {
    fontSize: 24,
    color: '#4CAF50',
    fontWeight: 'bold',
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 10,
  },
});
