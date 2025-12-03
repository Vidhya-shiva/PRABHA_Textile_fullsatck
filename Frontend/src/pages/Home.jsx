import React from "react";
import Banner from "../components/home/Banner";
import Categories from "../components/home/Categories";
import Experiance from "../components/home/Experiance";
import Collection from "../components/home/Collections";
import BestSelling from "../components/home/BestSelling";

const Home = () => {
  return (
    <main className="-mt-1 sm:mt-0">
      <Banner />
      <Categories />
      <Collection />
      <BestSelling />
      <Experiance />
    </main>
  );
};

export default Home;
