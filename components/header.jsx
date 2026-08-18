import { checkUser } from "@/lib/checkUser";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { GraduationCap, LayoutDashboard, PenBox } from "lucide-react";
import { SignInButton, UserButton } from "@clerk/nextjs";
import {
  DropdownMenu,
  DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu";
import { StarIcon } from "lucide-react";
import { FileText } from "lucide-react";

const Header = async () => {
  const user = await checkUser();

  const userId = user?.clerkUserId;

  return (
    <header className="fixed top-0 w-full border-b bg-background/80 backdrop-blur-md z-50 supports-[backdrop-filter]:bg-background/60">
      <nav className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link href="/">
          <Image
            src="/logo.png"
            alt="Sensai Logo"
            width={200}
            height={60}
            className="h-12 py-1 w-auto object-contain"
          />
        </Link>

        <div className="flex items-center space-x-2 md:space-x-4">
            {userId &&(
                <> 
                <Link href="/dashboard">
                    <Button>
                    <LayoutDashboard className="h-4 w-4 mr-2" />
                    <span className="hidden md:block">
                    Industry Insights
                        </span>
                    </Button>
                </Link>
            
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                        <StarIcon className="h-4 w-4" />
                        <span className="hidden md:block">
                        Growth Tools
                        </span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuItem asChild>
                        <Link href={"/resume"} className="flex items-center gap-2">
                            <FileText className="h-4 w-4" />
                            <span className="hidden md:block">
                            Build Resume
                            </span>
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <Link href={"/ai-cover-letter"} className="flex items-center gap-2">
                            <PenBox className="h-4 w-4" />
                            <span className="hidden md:block">
                            CV
                            </span>
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <Link href={"/interview"} className="flex items-center gap-2">
                            <GraduationCap className="h-4 w-4" />
                            <span className="hidden md:block">
                            Interview Prep
                            </span>
                        </Link>
                    </DropdownMenuItem>
                </DropdownMenuContent>
                </DropdownMenu>
            </>
            )}
                {userId ? (
            <UserButton />
        ) : (
            <SignInButton />
            )}
        </div>
      </nav>
    </header>
  );
};

export default Header;