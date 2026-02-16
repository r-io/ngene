import { StaticImageData } from 'next/image';
import React from 'react';

export type IconOrImage =
	| React.ComponentType<React.ComponentProps<'svg'>>
	| StaticImageData
	| React.ForwardRefExoticComponent<
			React.PropsWithoutRef<React.SVGProps<SVGSVGElement>> & {
				title?: string;
				titleId?: string;
			} & React.RefAttributes<SVGSVGElement>
	  >;
