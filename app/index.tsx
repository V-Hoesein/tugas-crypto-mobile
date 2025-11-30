import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Text, View } from "react-native";


export interface ICryptoData {
  id: string;
  symbol: string;
  name: string;
  nameid: string;
  rank: number;
  price_usd: string;
  percent_change_24h: string;
  percent_change_1h: string;
  percent_change_7d: string;
  price_btc: string;
  market_cap_usd: string;
  volume24: number;
  volume24a: number;
  csupply: string;
  tsupply: string;
  msupply: string;
}


export default function App() {
  const [cryptoData, setCryptoData] = useState<ICryptoData[]>([]);
  const [loading, setLoading] = useState<true | false>(true);
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchCryptoData()
  }, []);

  const fetchCryptoData = async () => {
    try {
      const response = await fetch(
        "https://api.coinlore.net/api/tickers/"
      );
      const data = await response.json();
      setCryptoData(data.data);
      setLoading(false);
    } catch (error) {
      console.log(error);
      setError("Gagal memuat data");
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }: { item: typeof cryptoData[0] }) => {
    const change24h = parseFloat(item.percent_change_24h);
    const isPositive = change24h >= 0;


    const formatprice = (price: string) => {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
      }).format(parseFloat(price));
    }

    const formatMarketCap = (marketCap: string) => {
      const value = parseFloat(marketCap);
      if (value >= 1_000_000_000) {
        return `${(value / 1_000_000_000).toFixed(2)} B`;
      } else if (value >= 1_000_000) {
        return `${(value / 1_000_000).toFixed(2)} M`;
      } else if (value >= 1_000) {
        return `${(value / 1_000).toFixed(2)} K`;
      } else {
        return value.toString();
      }
    }

    return (
      <View className="bg-white mx-4 my-2 p-4 shadow-sm border border-gray-200">
        {/* @Start Header */}
        <View className="flex-row items-center">
          <View className="bg-orange-500 w-10 h-10 rounded-full items-center justify-center mr-3">
            <Text className="text-white font-bold text-lg">{item.symbol.charAt(0)}</Text>
          </View>
          <View>
            <Text className="text-lg font-bold text-gray-800">{item.name}</Text>
            <Text className="text-sm text-gray-500">{item.symbol}</Text>
          </View>
          <View className="bg-blue-100 px3 py-1 rounded-full ml-auto">
            <Text>#{item.rank}</Text>
          </View>
        </View>
        {/* @End Header */}

        {/* Price */}
        <View className="mb-3">
          <Text className="text-2xl font-bold text-gray-900">
            {formatprice(item.price_usd)}
          </Text>
        </View>

        {/* Change 24h */}
        <View className="flex-row items-center">
          <Text className="text-gray-600 mr-2">Perubahan 24 Jam:</Text>
          <View className={`px-2 py-1 rounded-full ${isPositive ? 'bg-green-100' : 'bg-red-100'}`}>
            <Text className={`font-semibold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
              {isPositive ? '+' : ''}{item.percent_change_24h}%
            </Text>
          </View>
        </View>

        {/* Statistics */}
        <View className="border-t border-gray-100 pt-3">
          <View className="flex-row justify-between mb-2">
            <Text className="text-gray-600">Market Cap</Text>
            <Text>{formatMarketCap(item.market_cap_usd)}</Text>
          </View>
          <View className="flex-row justify-between mb-2">
            <Text className="text-gray-600">Volume (24h)</Text>
            <Text>{formatMarketCap(item.volume24.toString())}</Text></View>
        </View>
        <View className="flex-row justify-between">
          <Text className="text-gray-600">Supply</Text>
          <Text>
            {parseFloat(item.csupply).toLocaleString('en-US')}/
            {parseFloat(item.msupply).toLocaleString('en-US')}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-100">
      {/* Main Header */}
      <View className="bg-yellow-600 pt-12 pb-6 px-4">
        <Text className="text-3xl font-bold text-white">Cryptocurrency</Text>
        <Text className="text-gray-50 mt-1">Market Overview</Text>
      </View>

      {loading && (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#fbbf24" />
          <Text className="text-gray-400 mt-4">Memuat Data...</Text>
        </View>
      )}

      {!loading && error && (
        <View className="flex-1 items-center justify-center px-4">
          <Text className="text-red-500 text-center font-semibold">{error}</Text>
          <Text className="text-gray-600 mt-4 font-semibold">Silahkan refresh halaman</Text>
        </View>
      )}

      {!loading && !error && (
        <FlatList
          data={cryptoData}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerClassName="py-2" />
      )}
    </View>
  )
}