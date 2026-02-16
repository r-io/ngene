/** @type {import('tailwindcss').Config} */
module.exports = {
	content: [
		'./pages/**/*.{js,ts,jsx,tsx}',
		'./components/**/*.{js,ts,jsx,tsx}',
	],
	theme: {
		extend: {
			colors: {
				primary: {
					DEFAULT: '#ED2820',
					50: '#FEF2F2',
					100: '#FEF1F0',
					200: '#F9BBB9',
					250: '#DBDCDE',
					300: '#F69693',
					400: '#F3716E',
					500: '#F04C48',
					600: '#EC1914',
					700: '#B9130F',
					800: '#850E0B',
					900: '#510807',
				},
				secondary: {
					DEFAULT: '#6B7280',
					50: '#E4F6FA',
					100: '#C2C5CC',
					200: '#7DD5E7',
					300: '#25B0CC',
					400: '#1D899F',
					500: '#166879',
					600: '#104C59',
					700: '#092A31',
				},
				gray: {
					DEFAULT: '#E6E6E6',
					100: '#FEFEFE',
					200: '#E6E6E6',
					300: '#CBCCCD',
					400: '#ACAEB2',
					500: '#8E9197',
					600: '#737880',
					700: '#5C616B',
					800: '#474D59',
					900: '#343B48',
					1000: '#1A2130',
				},
				blue: {
					DEFAULT: '#4BC6DE',
				},
				red: {
					DEFAULT: '#ED2820',
					100: '#FEF1F0',
					400: '#ED2820',
					500: '#B7150F',
				},
				green: {
					DEFAULT: '#0E9F6E',
					100: '#DEF7EC',
					500: '#0E9F6E'
				}
			},
			fontFamily: {
				alwyn: ['AlwynNewRounded', 'sans-serif'],
				inter: ['Inter-Regular', 'sans-serif'],
				thin: ['Inter-Thin', 'sans-serif'],
				'inter-bold': ['Inter-Bold', 'sans-serif'],
			},
			borderColor: {
				'red-500': '#B7150F',
				'gray-500': '#8E9197',
				'gray-1000': '#1A2130',
			},
			listStyleType: {
				none: 'none',
				disc: 'disc',
				decimal: 'decimal',
				square: 'square',
				roman: 'upper-roman',
				'lower-roman': 'lower-roman',
				'lower-alpha': 'lower-alpha',
			}
		},
	},
	plugins: [require('@tailwindcss/forms')],
};
