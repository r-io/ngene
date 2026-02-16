// 1. Need to pull in a list of FreeLicenses to be displayed in a table that is searchable
//
import MagnifyingGlassIcon from '@heroicons/react/24/outline/MagnifyingGlassIcon';
import Button from 'components/atoms/Button';
import Input from 'components/atoms/Input';
import ToggleSortDirection from 'components/atoms/ToggleSortDirection';
import FreeLicenseTable from 'components/molecules/FreeLicenseTable';
import Spinner from 'components/molecules/Spinner';
import { TableMapper } from 'components/molecules/Table/Table';
import { useEffect, useState } from 'react';
import { useGetFreeUserLicensesMutation } from 'redux/api/adminAPI';
import { ILicenseDetails } from 'types/UserLicense';

const FreeLicenses: React.FC = () => {
	//  Search all
	const [search, setSearch] = useState('');

	// Search individual
	const [searchCreatedAt, setSearchCreatedAt] = useState('');
	const [searchFirstName, setSearchFirstName] = useState('');
	const [searchLastName, setSearchLastName] = useState('');
	const [searchEmail, setSearchEmail] = useState('');
	const [searchInstitution, setSearchInstitution] = useState('');
	const [searchLicenseName, setSearchLicenseName] = useState('');
	const [searchTier, setSearchTier] = useState('');
	const [searchDuration, setSearchDuration] = useState('');
	const [searchID, setSearchID] = useState('');
	const [searchExpiryDate, setSearchExpiryDate] = useState('');
	const [searchComment, setSearchComment] = useState('');
	const [searchStatus, setSearchStatus] = useState('');

	const [sortByColumn, setSortByColumn] = useState('id');
	const [sortDirection, setSortDirection] = useState('asc');
	const [hasFetched, setHasFetched] = useState(true);

	const [sortCreatedAt, setSortCreatedAt] = useState<boolean | null>(false);
	const [sortFirstName, setSortFirstName] = useState<boolean | null>(null);
	const [sortLastName, setSortLastName] = useState<boolean | null>(null);
	const [sortEmail, setSortEmail] = useState<boolean | null>(null);
	const [sortInstitution, setSortInstitution] = useState<boolean | null>(null);
	const [sortLicenseName, setSortLicenseName] = useState<boolean | null>(null);
	const [sortTier, setSortTier] = useState<boolean | null>(null);
	const [sortDuration, setSortDuration] = useState<boolean | null>(null);
	const [sortID, setSortID] = useState<boolean | null>(null);
	const [sortExpiryDate, setSortExpiryDate] = useState<boolean | null>(null);
	const [sortComment, setSortComment] = useState<boolean | null>(null);

	const [
		getUserFreeLicenses,
		{ data: FreeLicenses, isSuccess: getUserFreeLicensesSuccess },
	] = useGetFreeUserLicensesMutation();

	const handleSearchInput = (searchValue: string) => {
		setHasFetched(false);
	};

	const triggerTableRefresh = () => {
		setHasFetched(false);
	};

	const clearAllSortSettings = () => {
		setSortCreatedAt(null);
		setSortFirstName(null);
		setSortLastName(null);
		setSortEmail(null);
		setSortInstitution(null);
		setSortLicenseName(null);
		setSortTier(null);
		setSortDuration(null);
		setSortID(null);
		setSortExpiryDate(null);
	};

	const isSortNull = () => {
		const sorts = [
			// sortCreatedAt, - not included as by default this is on
			sortFirstName,
			sortLastName,
			sortEmail,
			sortInstitution,
			sortLicenseName,
			sortTier,
			sortDuration,
			sortID,
			sortExpiryDate,
		];

		if (sorts.every((x) => x === null)) {
			return true;
		}

		return false;
	};

	const isSearchEmpty = () => {
		const searches = [
			search,
			searchCreatedAt,
			searchFirstName,
			searchLastName,
			searchEmail,
			searchInstitution,
			searchLicenseName,
			searchTier,
			searchDuration,
			searchID,
			searchExpiryDate,
			searchComment,
		];

		if (searches.every((x) => x === null)) {
			return true;
		}

		return false;
	};

	// debounced handle of search for text input changes
	// to api calls
	useEffect(() => {
		if (isSearchEmpty() === false) {
			const timer = setTimeout(() => {
				handleSearchInput(search);
			}, 500);
			return () => clearTimeout(timer);
		}
	}, [
		search,
		// Search individual
		searchCreatedAt,
		searchFirstName,
		searchLastName,
		searchEmail,
		searchInstitution,
		searchLicenseName,
		searchTier,
		searchDuration,
		searchID,
		searchExpiryDate,
		searchStatus,
		searchComment,
	]);

	// non-debounced handle of sort changes to api call
	useEffect(() => {
		if (isSortNull() === false) {
			handleSearchInput(search);
		}
	}, [
		//Sort update
		sortCreatedAt,
		sortFirstName,
		sortLastName,
		sortEmail,
		sortInstitution,
		sortLicenseName,
		sortTier,
		sortDuration,
		sortID,
		sortExpiryDate,
		sortComment,
	]);

	const handleClearSearch = () => {
		setSearch('');
		setSearchCreatedAt('');
		setSearchFirstName('');
		setSearchLastName('');
		setSearchEmail('');
		setSearchInstitution('');
		setSearchLicenseName('');
		setSearchTier('');
		setSearchDuration('');
		setSearchID('');
		setSearchExpiryDate('');
		setSearchStatus('');
		setSearchComment('');
	};

	const convertDurationCodeToText = (periodCode: string) => {
		return periodCode;
		if (periodCode === 'YEARLY_3') {
			return '3 Years';
		}
		if (periodCode === 'YEARLY_1') {
			return '1 Year';
		}
		if (periodCode === 'MONTHLY_1') {
			return '30 Days';
		}
		return '-';
	};

	const findStatus = (expiryDate: string, assigned: boolean) => {
		if (!assigned) {
			return 'Unassigned';
		}
		let today = new Date();

		let year = parseInt(expiryDate.substring(0, 4));
		let month = parseInt(expiryDate.substring(5, 7));
		let day = parseInt(expiryDate.substring(8, 10));

		let exDate = new Date(year, month, day);

		// Compare exDate with today's date
		if (exDate < today) {
			return 'Expired';
		} else if (exDate.getTime() === today.getTime()) {
			return 'Expiring Today';
		} else {
			return 'Active';
		}
	};

	const downloadCSV = () => {
		const csvContent =
			'data:text/csv;charset=utf-8,' +
			'Created,Email,Type,Tier,Duration,ID,Comment\n' +
			FreeLicenses!
				.map((row) => {
					const createdAt = row.license?.start_date ?? '-';
					const email = row.license?.admin?.email ?? '-';
					const licenseName = row.license?.license_name ?? '-';
					const license = row.license?.account_license?.license ?? '-';
					const period = row.license?.account_license?.period ?? '-';
					const id = row.license?.license_number ?? '-';
					const comment = row.license?.comment ?? '_';

					return [
						createdAt,
						email,
						licenseName,
						license,
						period,
						id,
						comment
					].join(',');
				})
				.join('\n');
		const encodedUri = encodeURI(csvContent);
		const link = document.createElement('a');
		link.setAttribute('href', encodedUri);
		link.setAttribute('download', 'free_licences.csv');
		document.body.appendChild(link); // Required for FF
		link.click();
	};

	useEffect(() => {
		if (hasFetched === false) {
			getUserFreeLicenses({
				sortDirection: sortDirection,
				sortByColumn: sortByColumn,
				searchString: search,
				searchCreatedAt: searchCreatedAt,
				searchFirstName: searchFirstName,
				searchLastName: searchLastName,
				searchEmail: searchEmail,
				searchInstitution: searchInstitution,
				searchLicenseName: searchLicenseName,
				searchTier: searchTier,
				searchDuration: searchDuration,
				searchID: searchID,
				searchExpiryDate: searchExpiryDate,
				searchStatus: searchStatus,
				searchComment: searchComment,

				// Sort params
				sortByCreatedAt: sortCreatedAt,
				sortByFirstName: sortFirstName,
				sortByLastName: sortLastName,
				sortByEmail: sortEmail,
				sortByInstitution: sortInstitution,
				sortByLicenseName: sortLicenseName,
				sortByTier: sortTier,
				sortByDuration: sortDuration,
				sortByID: sortID,
				sortByExpiryDate: sortExpiryDate,
				sortComment: sortComment,
			});
			setHasFetched(true);
			return;
		}
	}, [hasFetched]);

	const searchTextClassName =
		'text-sm font-medium text-secondary-700 min-w-32 max-w-32 break-all';

	const searchTextClassNameLarge =
		'text-sm font-medium text-secondary-700 min-w-52 max-w-52 break-all';

	const mapper: TableMapper<ILicenseDetails> = [
		{
			heading: 'Created',
			columnName: 'createdAt',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortCreatedAt}
					onChange={(value) => {
						clearAllSortSettings();
						if (value == null) {
							setSortCreatedAt(true);
						} else {
							setSortCreatedAt(!value);
							triggerTableRefresh();
						}
					}}
				/>
			),
			renderSearch: (prop) => (
				<Input
					className={searchTextClassName}
					key="createdAt"
					type="text"
					value={searchCreatedAt}
					onChange={setSearchCreatedAt}
				/>
			),

			render: (prop) => `${prop.license.start_date ?? '-'}`,
		},
		{
			heading: 'Email',
			columnName: 'email',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortEmail}
					onChange={(value) => {
						clearAllSortSettings();
						if (value == null) {
							setSortEmail(true);
						} else {
							setSortEmail(!value);
						}
					}}
				/>
			),
			renderSearch: (prop) => (
				<Input
					className={searchTextClassNameLarge}
					key="email"
					// className="w-10"
					type="text"
					value={searchEmail}
					onChange={setSearchEmail}
				/>
			),
			render: (prop) => `${prop.license.admin?.email ?? '-'}`,
		},
		{
			heading: 'Type',
			columnName: 'license_name',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortLicenseName}
					onChange={(value) => {
						clearAllSortSettings();
						if (value == null) {
							setSortLicenseName(true);
						} else {
							setSortLicenseName(!value);
						}
					}}
				/>
			),
			renderSearch: (prop) => (
				<Input
					className={searchTextClassName}
					key="licenseName"
					// className="w-10"
					type="text"
					value={searchLicenseName}
					onChange={setSearchLicenseName}
				/>
			),
			render: (prop) => `${prop.license?.account_license.account ?? '-'}`,
		},
		{
			heading: 'Tier',
			columnName: 'license',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortTier}
					onChange={(value) => {
						clearAllSortSettings();
						if (value == null) {
							setSortTier(true);
						} else {
							setSortTier(!value);
						}
					}}
				/>
			),
			renderSearch: (prop) => (
				<Input
					className={searchTextClassName}
					key="tier"
					// className="w-10"
					type="text"
					value={searchTier}
					onChange={setSearchTier}
				/>
			),
			render: (prop) => `${prop.license.account_license?.license ?? '-'}`,
		},
		{
			heading: 'Duration',
			columnName: 'period',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortDuration}
					onChange={(value) => {
						clearAllSortSettings();
						if (value == null) {
							setSortDuration(true);
						} else {
							setSortDuration(!value);
						}
					}}
				/>
			),
			renderSearch: (prop) => (
				<Input
					className={searchTextClassName}
					key="duration"
					// className="w-10"
					type="text"
					value={searchDuration}
					onChange={setSearchDuration}
				/>
			),
			render: (prop) =>
				`${convertDurationCodeToText(
					prop.license.account_license?.period ?? '-'
				)}`,
		},
		{
			heading: 'ID',
			columnName: 'id',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortID}
					onChange={(value) => {
						clearAllSortSettings();
						if (value == null) {
							setSortID(true);
						} else {
							setSortID(!value);
						}
					}}
				/>
			),
			renderSearch: (prop) => (
				<Input
					className={searchTextClassName}
					key="id"
					// className="w-10"
					type="text"
					value={searchID}
					onChange={setSearchID}
				/>
			),
			render: (prop) => `${prop.license?.license_number ?? '-'}`,
		},
		{
			heading: 'Comment',
			columnName: 'comment',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortComment}
					onChange={(value) => {
						clearAllSortSettings();
						if (value == null) {
							setSortLastName(true);
						} else {
							setSortLastName(!value);
						}
					}}
				/>
			),
			renderSearch: (prop) => (
				<Input
					className={searchTextClassName}
					key="comment"
					// className="w-10"
					type="text"
					value={searchComment}
					onChange={setSearchComment}
				/>
			),
			render: (prop) => `${prop.license?.comment ?? '-'}`,
		},
	];

	const getRowClassName = (row: ILicenseDetails) => {
		if (true) {
			return 'hover:bg-primary-100';
		}
		return '';
	};

	const onSortByColumn = (columnName: string, sortDirection: string) => {
		// when sort is called send the column name and direction to the api call

		setSortByColumn(columnName);
		setSortDirection(sortDirection);
		setHasFetched(false);
	};

	return (
		<div className="flex flex-col items-stretch justify-center w-full">
			<div className="flex">
				<Input
					className="w-96"
					type="text"
					value={search}
					onChange={setSearch}
					Icon={MagnifyingGlassIcon}
				/>

				<Button
					className="mx-6 rounded-lg bg-primary text-white border border-primary h-[42px] py-3 mt-1"
					type="custom"
					onClick={handleClearSearch}
				>
					Clear
				</Button>
				<div className="flex-grow"></div>
				<Button
					className=" rounded-lg bg-primary text-white border border-primary h-[42px] py-3 mt-1"
					type="custom"
					onClick={downloadCSV}
				>
					Download
				</Button>
			</div>
			{hasFetched == false && <Spinner />}

			<div className="flex mt-4 overflow-visible">
				{getUserFreeLicensesSuccess == true && FreeLicenses != undefined && (
					<FreeLicenseTable<ILicenseDetails>
						data={FreeLicenses}
						mapper={mapper}
						rowClassName={getRowClassName}
						sortColumn={(sortByColumn, sortDirection) => {
							onSortByColumn(sortByColumn, sortDirection);
						}}
					/>
				)}
				{(getUserFreeLicensesSuccess == false || FreeLicenses == undefined) && (
					<FreeLicenseTable<ILicenseDetails>
						data={[]}
						mapper={mapper}
						rowClassName={getRowClassName}
						sortColumn={(sortByColumn, sortDirection) => {
							onSortByColumn(sortByColumn, sortDirection);
						}}
					/>
				)}
			</div>
		</div>
	);
};

export default FreeLicenses;
