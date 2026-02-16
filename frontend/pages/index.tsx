import type { NextPage } from 'next';
import router from 'next/router';
import { useEffect } from 'react';

const Home: NextPage = () => {
	useEffect(() => {
		// Redirect to '/login' when the component mounts
		router.push('/login');
	}, []);
	return <></>;
};

export default Home;
