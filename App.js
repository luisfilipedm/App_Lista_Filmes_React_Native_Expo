import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Criação do Stack de Navegação
const Stack = createNativeStackNavigator();

// ==========================================
// TELA 1: LISTA DE FILMES/SÉRIES (HomeScreen)
// ==========================================
function HomeScreen({ navigation }) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  // Consumindo a API REST quando a tela carrega
  useEffect(() => {
    fetch('https://api.tvmaze.com/shows')
      .then((response) => response.json())
      .then((data) => {
        setMovies(data.slice(0, 30)); // Pegando apenas os 30 primeiros para não pesar
        setLoading(false);
      })
      .catch((error) => {
        console.error('Erro ao buscar dados:', error);
        setLoading(false);
      });
  }, []);

  // Tela de carregamento enquanto a API responde
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text style={{ marginTop: 10 }}>Buscando catálogo...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={movies}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.card} 
            // Navegando para a tela de Detalhes e passando os dados do filme clicado
            onPress={() => navigation.navigate('Detalhes', { movie: item })}
          >
            <Image source={{ uri: item.image?.medium }} style={styles.thumbnail} />
            <View style={styles.cardText}>
              <Text style={styles.title}>{item.name}</Text>
              <Text style={styles.subtitle}>Gênero: {item.genres.join(', ')}</Text>
              <Text style={styles.rating}>⭐ Nota: {item.rating?.average || 'N/A'}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

// ==========================================
// TELA 2: DETALHES DO FILME (DetailsScreen)
// ==========================================
function DetailsScreen({ route }) {
  // Recebendo os dados enviados pela HomeScreen
  const { movie } = route.params;
  
  // A API do TVMaze devolve o resumo com tags HTML (<p>, <b>). Isso limpa as tags:
  const cleanSummary = movie.summary ? movie.summary.replace(/<[^>]+>/g, '') : 'Nenhuma descrição disponível.';

  return (
    <ScrollView style={styles.container}>
      <Image source={{ uri: movie.image?.original }} style={styles.coverImage} resizeMode="contain" />
      <View style={styles.detailsContent}>
        <Text style={styles.detailsTitle}>{movie.name}</Text>
        <Text style={styles.detailsSubtitle}>Ano: {movie.premiered?.substring(0, 4)} | Idioma: {movie.language}</Text>
        <Text style={styles.summary}>{cleanSummary}</Text>
      </View>
    </ScrollView>
  );
}

// ==========================================
// COMPONENTE PRINCIPAL (Roteador)
// ==========================================
export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Lista">
        <Stack.Screen 
          name="Lista" 
          component={HomeScreen} 
          options={{ title: 'Catálogo de Séries/Filmes' }} 
        />
        <Stack.Screen 
          name="Detalhes" 
          component={DetailsScreen} 
          options={{ title: 'Detalhes' }} 
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// ==========================================
// ESTILOS
// ==========================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 10,
    marginTop: 10,
    borderRadius: 8,
    padding: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  thumbnail: {
    width: 80,
    height: 120,
    borderRadius: 4,
  },
  cardText: {
    flex: 1,
    marginLeft: 15,
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  rating: {
    fontSize: 14,
    color: '#d4af37',
    fontWeight: 'bold',
  },
  coverImage: {
    width: '100%',
    height: 300,
    backgroundColor: '#000',
  },
  detailsContent: {
    padding: 20,
  },
  detailsTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  detailsSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 15,
  },
  summary: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
    textAlign: 'justify',
  },
});