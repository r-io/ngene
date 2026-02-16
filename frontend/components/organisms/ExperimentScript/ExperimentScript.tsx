import { redo, undo } from '@codemirror/commands';
import {
	LanguageSupport,
	StreamLanguage,
	StringStream,
} from '@codemirror/language';
import { ArrowPathIcon, PlayIcon } from '@heroicons/react/24/outline';
import { tags } from '@lezer/highlight';
import { createTheme } from '@uiw/codemirror-themes';
import CodeMirror, { ReactCodeMirrorRef } from '@uiw/react-codemirror';
import ButtonStopExperiment from 'components/molecules/ButtonStopExperiment';
import ButtonWithIcon from 'components/molecules/ButtonWithIcon';
import { useRouter } from 'next/router';
import copySvg from 'public/copy.svg';
import pasteSvg from 'public/paste.svg';
import redoSvg from 'public/redo.svg';
import syntaxSvg from 'public/syntax.svg';
import undoSvg from 'public/undo.svg';
import React, { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import {
	useDuplicateExperimentMutation,
	useGetExperimentNamesByFolderIdMutation,
	useUpdateExperimentMutation,
} from 'redux/api/experimentAPI';
import { useAppSelector } from 'redux/hooks';
import {
	updatePolling,
	updateScript,
	updateStatus,
} from 'redux/slices/projectSlice';
import { IExperiment, IExperimentPayload } from 'types/Experiment';

export interface IExperimentScript {
	experiments: IExperiment[];
	experimentId: number;
}

const ExperimentScript: React.FC<IExperimentScript> = ({
	experiments,
	experimentId,
}) => {
	const dispatch = useDispatch();
	const user = useAppSelector((state) => state.user);
	const router = useRouter();
	const codeRef = useRef<ReactCodeMirrorRef>(null);
	const projectId = Number(router.query.projectId);
	const folderId = Number(router.query.folderId);
	const [updateExperiment] = useUpdateExperimentMutation();
	const [getExperimentNamesByFolderId, { data }] =
		useGetExperimentNamesByFolderIdMutation();
	const [scriptValue, setScriptValue] = useState('');
	const [currentExperiment, setCurrentExperiment] =
		useState<IExperiment | null>();

	const [
		duplicateExperiment,
		{
			data: duplicateData,
			isSuccess: isSuccessDuplicate,
			error: duplicateError,
		},
	] = useDuplicateExperimentMutation();

	useEffect(() => {
		const experiment = experiments.find((exp) => exp.id === experimentId);
		if (data && experiment) {
			const trimmedExperimentName = experiment.name.replace(/ - \d+$/, '');
			const names = data
				.map((exp) => exp.name)
				.filter((n) => n.includes(trimmedExperimentName));
			let experimentVersion = names.length + 1;
			let duplicateExperimentName = `${trimmedExperimentName} - ${experimentVersion}`;
			while (names.includes(duplicateExperimentName)) {
				experimentVersion++;
				duplicateExperimentName = `${trimmedExperimentName} - ${experimentVersion}`;
			}

			duplicateExperiment({
				experimentId,
				folderId,
				name: duplicateExperimentName,
			});
		}
		// eslint-disable-next-line
	}, [data]);

	const findCurrentExperiment = () => {
		const currentExperiment = experiments.find(
			(experiment) => experiment.id === experimentId
		);
		if (!currentExperiment) return null;

		return currentExperiment;
	};

	useEffect(() => {
		if (experimentId) {
			setCurrentExperiment(findCurrentExperiment());
		}
		// eslint-disable-next-line
	}, [experimentId, experiments]);

	useEffect(() => {
		if (currentExperiment) {
			setScriptValue(currentExperiment.script);
		}
	}, [currentExperiment]);

	useEffect(() => {
		if (scriptValue) {
			updateExperiment({
				id: experimentId,
				script: scriptValue,
			} as IExperimentPayload);

			dispatch(
				updateScript({
					experimentId,
					script: scriptValue,
				})
			);
		}
		// eslint-disable-next-line
	}, [scriptValue]);

	const isFirstOrLastLine = (lineText: string): boolean => {
		if (codeRef && codeRef.current && codeRef.current.view) {
			const texts = codeRef.current.view.state.doc.toJSON();
			const index = texts.indexOf(lineText);
			let lastLine = codeRef.current.view.state.doc.lines - 1;
			while (texts[lastLine] === '') {
				lastLine--;
			}
			if (index === 0 || index === lastLine) {
				return true;
			}
			return false;
		}
		return false;
	};

	const ngeneLanguage = new LanguageSupport(
		StreamLanguage.define({
			name: 'ngene',
			startState: () => {
				return {};
			},
			token: (stream: StringStream, state: any): string | null => {
				const keywordMatch = stream.match(
					/\balg|alts|bdraws|block|bseed|cond|con|eff|eval|fact|fisher|foldover|model|orth|prec|rdraws|reject|repseed|rep|require|rows|rseed|start|wtp|rand|attributes|scenarios|overlap|availability|avail\b/
				);
				if (keywordMatch && Array.isArray(keywordMatch)) {
					const matchedKeyword = keywordMatch[0];
					if (
						new RegExp(`^\\s*;\\s*${matchedKeyword}\\b`).test(stream.string) && // Check if the keyword is preceded by a semicolon and any whitespace or no whitespace
						
						// Check if this token is at the start of line or preceded by a semicolon
						(stream.sol() || (() => {
							// Find the position before the current match
							const startPos = stream.pos - matchedKeyword.length;
							// Check characters before the match until we find a non-whitespace
							for (let i = startPos - 1; i >= 0; i--) {
								const ch = stream.string.charAt(i);
								if (ch === ';') {
									return true; // Preceded by semicolon
								}
								if (ch !== ' ' && ch !== '\t') {
									return false; // Preceded by something other than whitespace or semicolon
								}
							}
							return stream.sol(); // At start of line
						})())
					) {

						console.log('stream',stream.string);
						return 'keyword';
					}
				}
				if (stream.match(/\bdesign\b/i)) {
					return 'moduleKeyword';
				}
				if (stream.match(/[$]/)) {
					return 'moduleKeyword';
				}
				if (stream.match(/[?].*/)) {
					return 'comment';
				}
				stream.next();
				return null;
			},
			languageData: {
				commentTokens: { line: '?' },
			},
		})
	);

	const ngeneTheme = createTheme({
		theme: 'light',
		settings: {},
		styles: [
			{ tag: tags.keyword, color: '#0055cc' },
			{ tag: tags.moduleKeyword, color: '#ff5630' },
			{ tag: tags.comment, color: '#36b37e' },
		],
	});

	const handleClickUndo = () => {
		if (codeRef && codeRef.current && codeRef.current.view) {
			undo(codeRef.current.view);
		}
	};

	const handleClickRedo = () => {
		if (codeRef && codeRef.current && codeRef.current.view) {
			redo(codeRef.current.view);
		}
	};

	const handleClickCopy = () => {
		if (codeRef && codeRef.current && codeRef.current.view) {
			const { from, to } = codeRef.current.view.state.selection.asSingle().main;
			const text = codeRef.current.view.state.sliceDoc(from, to);
			navigator.clipboard.writeText(text);
		}
	};

	const handleClickPaste = async () => {
		if (codeRef && codeRef.current && codeRef.current.view) {
			const text = await navigator.clipboard.readText();
			const transactionSpec = codeRef.current.view.state.replaceSelection(text);
			const transaction = codeRef.current.view.state.update(transactionSpec);
			codeRef.current.view.dispatch(transaction);
		}
	};

	const handleClickSyntaxHelp = () => {
		window.open('https://choice-metrics.com/documentation.htm');
	};

	const handleClickRunSearch = () => {
		if (experimentId) {
			dispatch(updateStatus({ experimentId, status: 'queued' }));

			let script = scriptValue;
			if (codeRef && codeRef.current && codeRef.current.view) {
				script = codeRef.current.view.state.doc.toJSON().join('\n') || '';
				setScriptValue(script);
			}

			const experiment = currentExperiment;
			updateExperiment({
				id: experimentId,
				status: experiment?.status === 'loading' ? 'stopping' : 'pending',
				script,
				userId: user.id!,
			} as IExperimentPayload);

			dispatch(updatePolling(true));
			setTimeout(() => {
				dispatch(updatePolling(true));
			}, 1000);
			setTimeout(() => {
				dispatch(updatePolling(true));
			}, 3000);
		}
	};

	const DisplayActionButton = () => {
		const experiment = currentExperiment;
		if (
			!experiment ||
			['success', 'success_new', 'stopped'].includes(experiment.status)
		) {
			return null;
		}

		const isSearching = experiment.status === 'loading';

		if (
			isSearching ||
			['pending', 'stopping', 'queued', 'preparing'].includes(
				String(experiment.status)
			)
		) {
			return (
				<ButtonStopExperiment
					experimentId={experimentId}
					onRefresh={() => dispatch(updatePolling(true))}
				/>
			);
		}
		return (
			<ButtonWithIcon
				className="mx-0"
				icon={PlayIcon}
				title="Run Search"
				onClick={handleClickRunSearch}
			/>
		);
	};

	const handleClickDuplicateAndEditDesign = async () => {
		await getExperimentNamesByFolderId(folderId);
	};

	const DisplayDuplicateAndEditButton = () => {
		const experiment = currentExperiment;

		if (
			experiment &&
			!['default', 'error', 'warning'].includes(experiment.status)
		) {
			return (
				<ButtonWithIcon
					type="secondary"
					className="mr-2"
					icon={ArrowPathIcon}
					title="Duplicate & Edit"
					onClick={handleClickDuplicateAndEditDesign}
				/>
			);
		}
		return null;
	};

	const handleRedirect = (experimentIdToRedirect: number) => {
		router.push(
			`/project/${projectId}/folder/${folderId}/experiment/${experimentIdToRedirect}/script`
		);
	};

	useEffect(() => {
		if (isSuccessDuplicate && duplicateData) {
			handleRedirect(duplicateData.id);
		}
		// eslint-disable-next-line
	}, [isSuccessDuplicate, duplicateData]);

	useEffect(() => {
		if (duplicateError) {
			toast.error('There has been an error trying to duplicate the script.');
		}
	}, [duplicateError]);

	return (
		<>
			<div className="flex flex-row justify-between px-8 py-4">
				<div className="flex flex-row items-center space-x-2">
					<ButtonWithIcon
						icon={undoSvg}
						title="Undo"
						onClick={handleClickUndo}
						type="script"
					/>
					<ButtonWithIcon
						icon={redoSvg}
						title="Redo"
						onClick={handleClickRedo}
						type="script"
					/>
					<ButtonWithIcon
						icon={copySvg}
						title="Copy"
						onClick={handleClickCopy}
						type="script"
					/>
					<ButtonWithIcon
						icon={pasteSvg}
						title="Paste"
						onClick={handleClickPaste}
						type="script"
					/>
					<ButtonWithIcon
						icon={syntaxSvg}
						title="Syntax Help"
						onClick={handleClickSyntaxHelp}
						type="script"
					/>
				</div>
				<div className="flex">
					{DisplayDuplicateAndEditButton()}
					{DisplayActionButton()}
				</div>
			</div>
			<div className="relative flex flex-col justify-between ml-5 grow">
				<CodeMirror
					ref={codeRef}
					className="absolute flex w-full h-full shadow-md grow"
					value={scriptValue}
					height="100%"
					width="100%"
					extensions={[ngeneLanguage]}
					theme={ngeneTheme}
					readOnly={
						!['default', 'error', 'warning'].includes(
							String(currentExperiment?.status)
						)
					}
					onBlur={() => {
						if (codeRef && codeRef.current && codeRef.current.view) {
							setScriptValue(
								codeRef.current.view.state.doc.toJSON().join('\n') || ''
							);
						}
					}}
				/>
			</div>
		</>
	);
};

export default ExperimentScript;
