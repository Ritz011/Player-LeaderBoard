import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import React, { useState, useEffect, useRef } from "react";
import { FlatList, TouchableOpacity, Animated } from 'react-native';

import eventsData from './data/events.json';
import playerData from './data/player.json';


const Score_Rules = {
  TAKE_WICKET: 20,
  "50_RUNS_MILESTONE": 15,
  HIT_SIX: 2,
  HIT_FOUR: 1,
};

export default function App() {

  const [leaderBoard, setLeaderBoard] = useState([]);
  const [showTop, setShowTop] = useState(false);

  const fadeList = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const scores = {};

    playerData.forEach(player => {
      scores[player.id] = 0;
    });
    // console.log("Initail Scores: ", scores);

    eventsData.forEach(event => {
      const points = Score_Rules[event.action];
      scores[event.playerId] += points;
    });
    // console.log("After events: ", scores);

    const finalList = playerData.map(player => ({
      id: player.id,
      name: player.name,
      score: scores[player.id]
    }));
    finalList.sort((a, b) => b.score - a.score);
    setLeaderBoard(finalList);

  }, []
  );
  // console.log("FINAL LEADERBOARD:", leaderBoard);

  const dataToDisplay = showTop
    ? leaderBoard.filter(player => player.score >= 20)
    : leaderBoard;

  useEffect(() => {
    fadeList.setValue(0);
    Animated.timing(fadeList, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [dataToDisplay]);

  const renderItem = ({ item, index }) => {
    const rankColors = ["#FFD700", "#C0C0C0", "#CD7F32"];
    const opacity = new Animated.Value(0);
    const translateY = new Animated.Value(20);

    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        delay: index * 200,
        useNativeDriver: true,
      }),
    ]).start();

    return (
      <Animated.View
        style={{
          opacity,
          transform: [{ translateY }],
        }}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          style={[
            styles.card,
            index < 3 && {
              borderLeftColor: rankColors[index],
              borderLeftWidth: 6,
            },
          ]}
        >
          <View style={styles.cardContent}>
            <Text style={styles.rankText}>{index + 1}</Text>

            <View style={{ flex: 1 }}>
              <Text style={styles.playerName}>{item.name}</Text>
            </View>

            <Text style={styles.score}>{item.score}</Text>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>MVP LeaderBoard</Text>
      <StatusBar style="auto" />

      <TouchableOpacity
        style={styles.toggleButton}
        onPress={() => setShowTop(!showTop)}
      >

        <Text style={styles.toggleText}>
          {showTop ? "Show All Players" : "Show Top Players"}
        </Text>
      </TouchableOpacity>

      <Animated.View style={{ flex: 1, opacity: fadeList }}>
  <FlatList
    data={dataToDisplay}
    keyExtractor={(item) => item.id.toString()}
    renderItem={renderItem}
  />
</Animated.View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 20,
    backgroundColor: "#F4F6F8",
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#222",
  },

  card: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },

  cardContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  rankText: {
    fontSize: 18,
    fontWeight: "700",
    width: 30,
    textAlign: "center",
    color: "#444",
    marginRight: 15,
  },

  playerName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },

  score: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0066CC",
  },

  toggleButton: {
    backgroundColor: "#0066CC",
    paddingVertical: 12,
    borderRadius: 10,
    marginBottom: 20,
  },

  toggleText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
  },
});

