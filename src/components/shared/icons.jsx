'use client';

// One place for every icon on the site. Phosphor icons come in several
// weights; "duotone" gives each icon a soft second tone, which is what makes
// them feel finished. Pass weight="fill" for an active state.
import {
  House,
  BookOpenText,
  Lightbulb,
  UserCircle,
  SignIn,
  SignOut,
  MoonStars,
  Sun,
  PencilSimpleLine,
  Article,
  Heart,
  ChatCircleText,
  ShareNetwork,
  MagnifyingGlass,
  X,
  CircleNotch,
  CaretUp,
  CaretDown,
  CaretLeft,
  CaretRight,
  Trash,
  PencilSimple,
  Check,
  Minus,
  Plus,
  ArrowSquareOut,
  ImageSquare,
  TextB,
  TextItalic,
  TextHTwo,
  TextHThree,
  ListBullets,
  ListNumbers,
  Quotes,
  LinkSimple,
  ArrowUUpLeft,
  ArrowUUpRight,
  SlidersHorizontal,
  ArrowBendDownRight,
  Compass,
  Books,
  Crown,
  Waves,
  Scroll,
  Feather,
  Lock,
  SealCheck,
  Hourglass,
  PaperPlaneTilt,
  ArrowCounterClockwise,
  GraduationCap,
  Flask,
  Medal,
  WarningCircle,
  CheckCircle,
  Circle,
  Camera,
  BookBookmark,
} from '@phosphor-icons/react';

const make = (Icon, name, defaultWeight = 'duotone') => {
  const Wrapped = ({ weight = defaultWeight, ...props }) => (
    <Icon weight={weight} aria-hidden="true" {...props} />
  );
  Wrapped.displayName = name;
  return Wrapped;
};

export const IconHome = make(House, 'IconHome');
export const IconPosts = make(BookOpenText, 'IconPosts');
export const IconIdea = make(Lightbulb, 'IconIdea');
export const IconUser = make(UserCircle, 'IconUser');
export const IconSignIn = make(SignIn, 'IconSignIn', 'regular');
export const IconSignOut = make(SignOut, 'IconSignOut', 'regular');
export const IconMoon = make(MoonStars, 'IconMoon');
export const IconSun = make(Sun, 'IconSun');
export const IconWrite = make(PencilSimpleLine, 'IconWrite');
export const IconManage = make(Article, 'IconManage');
export const IconHeart = make(Heart, 'IconHeart');
export const IconComment = make(ChatCircleText, 'IconComment');
export const IconShare = make(ShareNetwork, 'IconShare');
export const IconSearch = make(MagnifyingGlass, 'IconSearch', 'regular');
export const IconClose = make(X, 'IconClose', 'bold');
export const IconSpinner = make(CircleNotch, 'IconSpinner', 'bold');
export const IconUp = make(CaretUp, 'IconUp', 'bold');
export const IconDown = make(CaretDown, 'IconDown', 'bold');
export const IconPrev = make(CaretLeft, 'IconPrev', 'bold');
export const IconNext = make(CaretRight, 'IconNext', 'bold');
export const IconTrash = make(Trash, 'IconTrash');
export const IconEdit = make(PencilSimple, 'IconEdit');
export const IconCheck = make(Check, 'IconCheck', 'bold');
export const IconMinus = make(Minus, 'IconMinus', 'bold');
export const IconPlus = make(Plus, 'IconPlus', 'bold');
export const IconOpen = make(ArrowSquareOut, 'IconOpen');
export const IconImage = make(ImageSquare, 'IconImage');
export const IconBold = make(TextB, 'IconBold', 'bold');
export const IconItalic = make(TextItalic, 'IconItalic', 'bold');
export const IconH2 = make(TextHTwo, 'IconH2', 'bold');
export const IconH3 = make(TextHThree, 'IconH3', 'bold');
export const IconBullets = make(ListBullets, 'IconBullets', 'bold');
export const IconNumbers = make(ListNumbers, 'IconNumbers', 'bold');
export const IconQuote = make(Quotes, 'IconQuote', 'bold');
export const IconLink = make(LinkSimple, 'IconLink', 'bold');
export const IconUndo = make(ArrowUUpLeft, 'IconUndo', 'bold');
export const IconRedo = make(ArrowUUpRight, 'IconRedo', 'bold');
export const IconFilter = make(SlidersHorizontal, 'IconFilter');
export const IconReply = make(ArrowBendDownRight, 'IconReply');
export const IconCompass = make(Compass, 'IconCompass');
export const IconBooks = make(Books, 'IconBooks');
export const IconCrown = make(Crown, 'IconCrown');
export const IconWaves = make(Waves, 'IconWaves');
export const IconScroll = make(Scroll, 'IconScroll');
export const IconFeather = make(Feather, 'IconFeather');
export const IconLock = make(Lock, 'IconLock', 'fill');
export const IconSeal = make(SealCheck, 'IconSeal');
export const IconHourglass = make(Hourglass, 'IconHourglass');
export const IconSend = make(PaperPlaneTilt, 'IconSend');
export const IconUndoArrow = make(ArrowCounterClockwise, 'IconUndoArrow', 'bold');
export const IconAffiliation = make(GraduationCap, 'IconAffiliation');
export const IconResearching = make(Flask, 'IconResearching');
export const IconMedal = make(Medal, 'IconMedal');
export const IconWarning = make(WarningCircle, 'IconWarning');
export const IconDone = make(CheckCircle, 'IconDone', 'fill');
export const IconTodo = make(Circle, 'IconTodo', 'regular');
export const IconCamera = make(Camera, 'IconCamera');
export const IconCollection = make(BookBookmark, 'IconCollection');
