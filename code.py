from pathlib import Path

def creatfile():
    try:
        name=input("enter the file name :")
        path= Path(name)
        if not path.exists():
            with open(path,"w") as sh:
                data= input("enter what you want to enter:")
                sh.write(data)
            print("file created succesfully")        

        else:
            print("invalid file or the file with this name already exists")

        
    except Exception as err:
        print(f"error occured as {err} ")

def readfile():

    try:
        name=input("enter the file name:")
        path=Path(name)
        if path.exists():
            with open(path,"r") as sh:
                content= sh.read()
                print(content)

        else:
            print("the file do not exists")

    except Exception as err:
         print(f" error occured as {err}")


def updatefile():
    try:
        name= input("enter the name of file:")
        path=Path(name)

        if path.exists():
            print("opration as follows:")
            print("TO RENAME A FILE CHOOSE OPTION 1")
            print("TO APPPEND A FILE CHOOSE OPTION 2")
            print("TO OVERWRITE A FILE CHOOSE OPTION 3")

            option=  int(input(" enter your option:"))

            if option==1:
                 new_name= input("enter the new name:")
                 path=Path(new_name)
                 if not path.exists():
                     path.rename(new_name)

                     print("name chaged succesfully")

                 else:
                     print("file of this name already exsist ,enter another name ")
                
            elif option==2:
                with open(path,"a") as sh:
                    data= input("enter what you wanna apppend:")
                    sh.write("\n"+data)

                    print("data appended succesfully")

            elif option==3:
                with open(path,"w") as sh:
                    data= input("enter what you wanna overwrite:")
                    sh.write("\n"+data)
                    
                    print("data overwritten succesfully")
                    

    except Exception as err:
        print(f"an error occured as {err} ")


def deletefile(): 
   
    try:
        name=input("enter the name of the file")
        path=Path(name)

        if path.exists():
            path.unlink()
            print(" file deleted succesfully")

        else:
            print("no file is present with this name")


    except Exception as err:
        print(f"an error occured as {err}")




print("TO CREATE A FILE CHOOSE OPTION 1")
print("TO READ A FILE CHOOSE OPTION 2")
print("TO UPDATE A FILE CHOOSE OPTION 3")
print("TO DELETE A FILE CHOOSE OPTION 4")

option=int(input("enter your option :--"))

if option==1:
    creatfile()

if option==2:

    readfile()

if option==3:
    updatefile()

if option==4:
    deletefile()