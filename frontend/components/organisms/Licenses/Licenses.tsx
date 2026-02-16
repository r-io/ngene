// 1. Need to pull in a list of licenses to be displayed in a table that is searchable
//
import ArrowPathIcon from '@heroicons/react/24/outline/ArrowPathIcon';
import MagnifyingGlassIcon from '@heroicons/react/24/outline/MagnifyingGlassIcon';
import EllipsisVerticalIcon from '@heroicons/react/24/solid/EllipsisVerticalIcon';
import Button from 'components/atoms/Button';
import Input from 'components/atoms/Input';
import ToggleSortDirection from 'components/atoms/ToggleSortDirection';
import Spinner from 'components/molecules/Spinner';
import Table, { TableMapper } from 'components/molecules/Table/Table';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';

import { useGetUserLicensesMutation } from 'redux/api/adminAPI';
import { useRefreshInvoiceUrlMutation, useResyncInvoicesMutation } from 'redux/api/userLicenseAPI';
import { ILicenseDetails } from 'types/UserLicense';

const Licenses = () => {
	const router = useRouter();

	//  Search all
	const [search, setSearch] = useState('');

	// Search individual
	const [searchCreatedAt, setSearchCreatedAt] = useState('');
	const [searchFirstName, setSearchFirstName] = useState('');
	const [searchLastName, setSearchLastName] = useState('');
	const [searchEmail, setSearchEmail] = useState('');
	const [searchAdminEmail, setSearchAdminEmail] = useState('');
	const [searchInstitution, setSearchInstitution] = useState('');
	const [searchLicenseName, setSearchLicenseName] = useState('');
	const [searchTier, setSearchTier] = useState('');
	const [searchDuration, setSearchDuration] = useState('');
	const [searchID, setSearchID] = useState('');
	const [searchExpiryDate, setSearchExpiryDate] = useState('');
	const [searchStatus, setSearchStatus] = useState('');
	const [searchInvoice, setSearchInvoice] = useState('');

	const [sortByColumn, setSortByColumn] = useState('id');
	const [sortDirection, setSortDirection] = useState('asc');
	const [hasFetched, setHasFetched] = useState(true);

	const [sortCreatedAt, setSortCreatedAt] = useState<boolean | null>(false);
	const [sortFirstName, setSortFirstName] = useState<boolean | null>(null);
	const [sortLastName, setSortLastName] = useState<boolean | null>(null);
	const [sortEmail, setSortEmail] = useState<boolean | null>(null);
	const [sortAdminEmail, setSortAdminEmail] = useState<boolean | null>(null);
	const [sortInstitution, setSortInstitution] = useState<boolean | null>(null);
	const [sortLicenseName, setSortLicenseName] = useState<boolean | null>(null);
	const [sortTier, setSortTier] = useState<boolean | null>(null);
	const [sortDuration, setSortDuration] = useState<boolean | null>(null);
	const [sortID, setSortID] = useState<boolean | null>(null);
	const [sortExpiryDate, setSortExpiryDate] = useState<boolean | null>(null);
	const [sortByStatus, setSortByStatus] = useState<boolean | null>(null);
	const [sortByInvoice, setSortByInvoice] = useState<boolean | null>(null);

	// State for popover menu
	const [openMenuId, setOpenMenuId] = useState<string | null>(null);
	const menuRef = useRef<HTMLDivElement>(null);

	// Close menu when clicking outside
	useEffect(() => {
		function handleClickOutside(event: MouseEvent) {
			if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
				setOpenMenuId(null);
			}
		}
		document.addEventListener('mousedown', handleClickOutside);
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, [menuRef]);

	// Toggle menu open/closed
	const toggleMenu = (id: string) => {
		setOpenMenuId(openMenuId === id ? null : id);
	};

	const [
		getUserLicenses,
		{ data: licenses, isSuccess: getUserLicensesSuccess },
	] = useGetUserLicensesMutation();

	const [
		resyncInvoices,
		{ data: invoices, isSuccess: isInvoiceSyncSuccess, isLoading: isInvoiceSyncLoading },
	]=useResyncInvoicesMutation();

	const [
		refreshInvoiceUrl,
		{ isLoading: isRefreshingInvoice },
	]=useRefreshInvoiceUrlMutation();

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
		setSortAdminEmail(null);
		setSortInstitution(null);
		setSortLicenseName(null);
		setSortTier(null);
		setSortDuration(null);
		setSortID(null);
		setSortExpiryDate(null);
		setSortByStatus(null);
		setSortByInvoice(null);
	};

	const isSortNull = () => {
		const sorts = [
			// sortCreatedAt, - not included as by default this is on
			sortFirstName,
			sortLastName,
			sortEmail,
			sortAdminEmail,
			sortInstitution,
			sortLicenseName,
			sortTier,
			sortDuration,
			sortID,
			sortExpiryDate,
			sortByStatus,
			sortByInvoice,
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
			searchAdminEmail,
			searchInstitution,
			searchLicenseName,
			searchTier,
			searchDuration,
			searchID,
			searchExpiryDate,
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
		searchAdminEmail,
		searchInstitution,
		searchLicenseName,
		searchTier,
		searchDuration,
		searchID,
		searchExpiryDate,
		searchStatus,
		searchInvoice,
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
		sortAdminEmail,
		sortInstitution,
		sortLicenseName,
		sortTier,
		sortDuration,
		sortID,
		sortExpiryDate,
		sortByStatus,
		sortByInvoice,
	]);

	const handleResyncInvoices = () => {
		resyncInvoices({});
	}

	const handleClearSearch = () => {
		setSearch('');
		setSearchCreatedAt('');
		setSearchFirstName('');
		setSearchLastName('');
		setSearchEmail('');
		setSearchAdminEmail('');
		setSearchInstitution('');
		setSearchLicenseName('');
		setSearchTier('');
		setSearchDuration('');
		setSearchID('');
		setSearchExpiryDate('');
		setSearchStatus('');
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
			'Created,FirstName,LastName,Email,Admin Email,Institution,Type,Tier,Duration,ID,ExpiryDate,Status,Invoice Status,Invoice URL\n' +
			licenses!
				.map((row) => {
					const createdAt = row.license?.start_date ?? '-';
					const firstName = row.license?.member?.firstName ?? '-';
					const lastName = row.license?.member?.lastName ?? '-';
					const email = row.license?.member?.email ?? '-';
					const adminEmail = row.license?.admin?.email ?? '-';
					const schoolName = row.license?.school_name ?? '-';
					const licenseName = row.license?.license_name ?? '-';
					const license = row.license?.account_license?.license ?? '-';
					const period = row.license?.account_license?.period ?? '-';
					const id = row.license?.license_number ?? '-';
					const expiryDate = row.license?.expiry_date ?? '-';
					const status =
						findStatus(row.license.expiry_date, row.license.member !== null) ??
						'-';
					const invoiceStatus = row.invoice?.status ?? '_';
					const invoiceURL = row.invoice?.hosted_invoice_url ?? '-';

					return [
						createdAt,
						firstName,
						lastName,
						email,
						adminEmail,
						schoolName,
						licenseName,
						license,
						period,
						id,
						expiryDate,
						status,
						invoiceStatus,
						invoiceURL,
					].join(',');
				})
				.join('\n');
		const encodedUri = encodeURI(csvContent);
		const link = document.createElement('a');
		link.setAttribute('href', encodedUri);
		link.setAttribute('download', 'licences.csv');
		document.body.appendChild(link); // Required for FF
		link.click();
	};

	const handleEmailClick = (email: string) => {
		// Navigate to the Users tab with the email in the search
		router.push(`/admin-panel?tab=users&search=${encodeURIComponent(email)}`);
	};

	const handleRefreshInvoiceUrl = (invoiceId: string) => {
		if (invoiceId) {
			refreshInvoiceUrl(invoiceId)
				.unwrap()
				.then(() => {
					// Refresh the licenses list to show the updated URL
					setHasFetched(false);
				})
				.catch((error) => {
					console.error('Failed to refresh invoice URL:', error);
				});
		}
	};

	useEffect(() => {
		if (hasFetched === false) {
			getUserLicenses({
				sortDirection: sortDirection,
				sortByColumn: sortByColumn,
				searchString: search,
				searchCreatedAt: searchCreatedAt,
				searchFirstName: searchFirstName,
				searchLastName: searchLastName,
				searchEmail: searchEmail,
				searchAdminEmail: searchAdminEmail,
				searchInstitution: searchInstitution,
				searchLicenseName: searchLicenseName,
				searchTier: searchTier,
				searchDuration: searchDuration,
				searchID: searchID,
				searchExpiryDate: searchExpiryDate,
				searchStatus: searchStatus,
				searchInvoice: searchInvoice,

				// Sort params
				sortByCreatedAt: sortCreatedAt,
				sortByFirstName: sortFirstName,
				sortByLastName: sortLastName,
				sortByEmail: sortEmail,
				sortByAdminEmail: sortAdminEmail,
				sortByInstitution: sortInstitution,
				sortByLicenseName: sortLicenseName,
				sortByTier: sortTier,
				sortByDuration: sortDuration,
				sortByID: sortID,
				sortByExpiryDate: sortExpiryDate,
				sortByStatus: sortByStatus,
				sortByInvoice: sortByInvoice,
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
			heading: 'First Name',
			columnName: 'firstName',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortFirstName}
					onChange={(value) => {
						clearAllSortSettings();
						if (value == null) {
							setSortFirstName(true);
						} else {
							setSortFirstName(!value);
						}
					}}
				/>
			),
			renderSearch: (prop) => (
				<Input
					className={searchTextClassName}
					key="firstName"
					// className="w-10"
					type="text"
					value={searchFirstName}
					onChange={setSearchFirstName}
				/>
			),
			render: (prop) => `${prop.license.member?.firstName ?? '-'}`,
		},
		{
			heading: 'Last Name',
			columnName: 'lastName',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortLastName}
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
					key="lastName"
					// className="w-10"
					type="text"
					value={searchLastName}
					onChange={setSearchLastName}
				/>
			),
			render: (prop) => `${prop.license.member?.lastName ?? '-'}`,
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
			render: (prop) => {
				const email = prop.license.member?.email ?? '-';
				return email !== '-' ? (
					<div 
						className="text-primary cursor-pointer hover:underline" 
						onClick={() => handleEmailClick(email)}
					>
						{email}
					</div>
				) : (
					<div>{email}</div>
				);
			},
		},
		{
			heading: 'Admin Email',
			columnName: 'admin_email',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortAdminEmail}
					onChange={(value) => {
						clearAllSortSettings();
						if (value == null) {
							setSortAdminEmail(true);
						} else {
							setSortAdminEmail(!value);
						}
					}}
				/>
			),
			renderSearch: (prop) => (
				<Input
					className={searchTextClassNameLarge}
					key="adminEmail"
					type="text"
					value={searchAdminEmail}
					onChange={setSearchAdminEmail}
				/>
			),
			render: (prop) => {
				const adminEmail = prop.license?.admin?.email ?? '-';
				return adminEmail !== '-' ? (
					<div 
						className="text-primary cursor-pointer hover:underline" 
						onClick={() => handleEmailClick(adminEmail)}
					>
						{adminEmail}
					</div>
				) : (
					<div>{adminEmail}</div>
				);
			},
		},
		{
			heading: 'Institution',
			columnName: 'school_name',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortInstitution}
					onChange={(value) => {
						clearAllSortSettings();
						if (value == null) {
							setSortInstitution(true);
						} else {
							setSortInstitution(!value);
						}
					}}
				/>
			),
			renderSearch: (prop) => (
				<Input
					className={searchTextClassName}
					key="institution"
					// className="w-10"
					type="text"
					value={searchInstitution}
					onChange={setSearchInstitution}
				/>
			),
			render: (prop) => `${prop.license?.school_name ?? '-'}`,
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
			render: (prop) => `${prop.license?.account_license?.account ?? '-'}`,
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
			heading: 'Expiry Date',
			columnName: '',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortExpiryDate}
					onChange={(value) => {
						clearAllSortSettings();
						if (value == null) {
							setSortExpiryDate(true);
						} else {
							setSortExpiryDate(!value);
						}
					}}
				/>
			),
			renderSearch: (prop) => (
				<Input
					className={searchTextClassName}
					key="expiryDate"
					// className="w-10"
					type="text"
					value={searchExpiryDate}
					onChange={setSearchExpiryDate}
				/>
			),
			render: (prop) => `${prop.license?.expiry_date ?? '-'}`,
		},
		{
			heading: 'Status',
			columnName: 'status',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortByStatus}
					onChange={(value) => {
						clearAllSortSettings();
						if (value == null) {
							setSortByStatus(true);
						} else {
							setSortByStatus(!value);
						}
					}}
				/>
			),
			renderSearch: (prop) => (
				<Input
					className={searchTextClassName}
					key="status"
					// className="w-10"
					type="text"
					value={searchStatus}
					onChange={setSearchStatus}
				/>
			),
			render: (prop) =>
				`${
					// findStatus(prop.license.expiry_date, prop.license.member !== null) ??
					// '-'
					prop.license.status ?? '-'
				}`,
		},
		{
			heading: 'Invoice',
			columnName: 'invoice_status',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortByInvoice}
					onChange={(value) => {
						clearAllSortSettings();
						if (value == null) {
							setSortByInvoice(true);
						} else {
							setSortByInvoice(!value);
						}
					}}
				/>
			),
			renderSearch: (prop) => (
				<Input
					className={searchTextClassName}
					key="invoice"
					// className="w-10"
					type="text"
					value={searchInvoice}
					onChange={setSearchInvoice}
				/>
			),
			render: (prop) =>
				findStatus(prop.license.expiry_date, prop.license.member !== null) ===
					'Active' && !prop?.license.stripe_invoice?.status ? (
					<div className="ml-1">
						<span className="contents font-[12px] text-primary">Free</span>
					</div>
				) : // When there is no invoice and the license is not active
				!prop.license?.stripe_invoice?.status ? (
					<div className="ml-1 cursor-pointer">
						<span className="contents font-[12px] text-primary">-</span>
					</div>
				) : (
					// When there is an invoice show the status and onclick navigate to the 
					// invoice URL
					<div className="flex items-center">
						<a
							href={prop.license?.stripe_invoice?.invoice_url ?? '-'}
							target="_blank"
							rel="noreferrer"
							className="inline"
						>
							<div className="ml-1 cursor-pointer">
								<span className="contents font-[12px] text-primary">
									{prop.license?.stripe_invoice?.status
										? prop.license?.stripe_invoice?.status?.charAt(0)?.toUpperCase() +
										  prop.license?.stripe_invoice?.status?.slice(1)
										: '-'}
								</span>
							</div>
						</a>
					</div>
				),
		},
		{
			heading: 'Actions',
			columnName: 'actions',
			renderToggleSort: () => <div className="invisible" />,
			renderSearch: () => <div className="h-10" />,
			render: (prop) => 
				prop.license?.stripe_invoice?.id ? (
					<div className="flex justify-center relative">
						<button
							onClick={() => toggleMenu(prop.license?.stripe_invoice?.id as string)}
							className="p-1 text-gray-500 hover:text-primary rounded-full hover:bg-gray-100"
							title="Actions"
						>
							<EllipsisVerticalIcon className="h-5 w-5" />
						</button>
						
						{openMenuId === prop.license?.stripe_invoice?.id && (
							<div 
								ref={menuRef}
								className="absolute right-0 z-10 mt-6 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none"
							>
								<button
									onClick={() => {
										handleRefreshInvoiceUrl(prop.license?.stripe_invoice?.id as string);
										setOpenMenuId(null);
									}}
									className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
								>
									<ArrowPathIcon className="h-4 w-4 mr-2" />
									Refresh Invoice
								</button>
							</div>
						)}
					</div>
				) : <div />,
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

			{(isInvoiceSyncLoading || isRefreshingInvoice) && <Spinner />}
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
				<Button
					className="mx-6 rounded-lg bg-primary text-white border border-primary h-[42px] py-3 mt-1"
					type="custom"
					onClick={handleResyncInvoices}
				>
					Sync Invoices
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
				{getUserLicensesSuccess == true && licenses != undefined && (
					<Table<ILicenseDetails>
						data={licenses}
						mapper={mapper}
						rowClassName={getRowClassName}
						sortColumn={(sortByColumn, sortDirection) => {
							onSortByColumn(sortByColumn, sortDirection);
						}}
					/>
				)}
				{(getUserLicensesSuccess == false || licenses == undefined) && (
					<Table<ILicenseDetails>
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

export default Licenses;
